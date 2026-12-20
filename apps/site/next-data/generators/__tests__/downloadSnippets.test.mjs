import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { availableLocaleCodes } from '@node-core/website-i18n';
import en from '@node-core/website-i18n/locales/en.json' with { type: 'json' };

import generateDownloadSnippets from '#site/next-data/generators/downloadSnippets.mjs';
import createInterpreter from '#site/util/interpreter';

const NAMESPACE = 'layouts.download.codeBox.snippets';

const release = {
  status: 'LTS',
  major: 24,
  version: '24.0.0',
  versionWithPrefix: 'v24.0.0',
  npm: '11.0.0',
};

// Every branch the snippets switch on
const CONTEXTS = ['WIN', 'MAC', 'LINUX'].flatMap(os =>
  ['NVM', 'VP'].flatMap(installMethod =>
    ['LTS', 'Alpha'].map(status => ({
      os,
      installMethod,
      release: { ...release, status },
    }))
  )
);

const getSnippetMessages = messages =>
  NAMESPACE.split('.').reduce((acc, key) => acc?.[key], messages);

const placeholders = text =>
  [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name).sort();

// `next-intl` is mocked for unit tests, so resolve messages directly. This is
// strict on purpose: a missing key or placeholder value is a test failure
const createSnippetTranslator =
  messages =>
  (key, values = {}) => {
    const message = key
      .split('.')
      .reduce((acc, part) => acc?.[part], getSnippetMessages(messages));

    assert.equal(typeof message, 'string', `missing message: ${key}`);

    return message.replace(/\{(\w+)\}/g, (_, name) => {
      assert.ok(name in values, `${key}: missing value for {${name}}`);
      return values[name];
    });
  };

const render = (content, props, t) => {
  const interpreter = createInterpreter({}, 'script');
  interpreter.import({ props, t });
  interpreter.run(`exports.content = \`${content}\``);
  return interpreter.exports.content;
};

const snippets = await generateDownloadSnippets();

describe('generateDownloadSnippets', () => {
  it('loads a single, locale-agnostic set of bash snippets', () => {
    assert.ok(snippets.length > 0);

    for (const snippet of snippets) {
      assert.equal(snippet.language, 'bash');
      assert.ok(snippet.content.length > 0, `${snippet.name} is empty`);
    }

    assert.equal(
      new Set(snippets.map(({ name }) => name)).size,
      snippets.length,
      'snippet names must be unique'
    );
  });

  it('only references snippet messages that exist in en.json', () => {
    const t = createSnippetTranslator(en);

    for (const { name, content } of snippets) {
      for (const props of CONTEXTS) {
        assert.doesNotThrow(
          () => render(content, props, t),
          `${name} (${props.os}, ${props.installMethod}, ${props.release.status})`
        );
      }
    }
  });

  it('does not reference any unused snippet messages', () => {
    const used = new Set();

    const t = (key, values) => {
      used.add(key);
      return createSnippetTranslator(en)(key, values);
    };

    for (const { content } of snippets) {
      for (const props of CONTEXTS) {
        render(content, props, t);
      }
    }

    const defined = Object.entries(getSnippetMessages(en)).flatMap(
      ([group, messages]) => Object.keys(messages).map(k => `${group}.${k}`)
    );

    assert.deepEqual(
      defined.filter(key => !used.has(key)),
      [],
      'unused messages should be removed from en.json'
    );
  });

  it('renders translated snippet messages for every locale', async () => {
    for (const locale of availableLocaleCodes) {
      const { default: messages } = await import(
        `@node-core/website-i18n/locales/${locale}.json`,
        { with: { type: 'json' } }
      );

      const translated = getSnippetMessages(messages);

      // Untranslated locales fall back to English at runtime
      if (!translated) {
        continue;
      }

      const t = createSnippetTranslator(messages);

      for (const [group, entries] of Object.entries(translated)) {
        for (const key of Object.keys(entries)) {
          const english = getSnippetMessages(en)[group]?.[key];

          assert.ok(english, `${locale}: ${group}.${key} is not in en.json`);

          // Translations must keep the same placeholders as the English source
          assert.deepEqual(
            placeholders(entries[key]),
            placeholders(english),
            `${locale}: ${group}.${key} placeholders differ from en.json`
          );

          assert.doesNotThrow(() =>
            t(`${group}.${key}`, { url: 'https://example.com', version: '1' })
          );
        }
      }
    }
  });
});
