import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { describe, it, mock } from 'node:test';

// The modules loaded from here on, to tell whether the default highlighter,
// which imports every grammar Shiki bundles, was loaded
const loaded = new Set();

registerHooks({
  load(url, context, nextLoad) {
    loaded.add(new URL(url).pathname);

    return nextLoad(url, context);
  },
});

const defaultHighlighter = new URL('../index.mjs', import.meta.url).pathname;

// Simplified mocks - only mock what's actually needed
mock.module('../index.mjs', {
  exports: {
    default: () => ({ highlightToHast: mock.fn(() => ({ children: [] })) }),
  },
});

mock.module('classnames', {
  exports: { default: (...args) => args.filter(Boolean).join(' ') },
});

mock.module('hast-util-to-string', {
  exports: { toString: () => 'code' },
});

const mockVisit = mock.fn();
mock.module('unist-util-visit', {
  exports: { visit: mockVisit, SKIP: Symbol() },
});

describe('rehypeShikiji', async () => {
  const { default: rehypeShikiji } = await import('../plugin.mjs');
  const mockTree = { type: 'root', children: [] };

  // Runs first, as the cases after it load the default highlighter
  it('only loads the default highlighter without a highlighter', async () => {
    await rehypeShikiji({ highlighter: { highlightToHast: mock.fn() } });
    assert.ok(!loaded.has(defaultHighlighter));

    await rehypeShikiji();
    assert.ok(loaded.has(defaultHighlighter));
  });

  it('calls visit twice', async () => {
    mockVisit.mock.resetCalls();
    (await rehypeShikiji())(mockTree);
    assert.strictEqual(mockVisit.mock.calls.length, 2);
  });

  it('creates CodeTabs for multiple code blocks', async () => {
    const parent = {
      children: [
        {
          tagName: 'pre',
          children: [
            {
              tagName: 'code',
              data: { meta: 'displayName="JS"' },
              properties: { className: ['language-js'] },
            },
          ],
        },
        {
          tagName: 'pre',
          children: [
            {
              tagName: 'code',
              data: { meta: 'displayName="TS"' },
              properties: { className: ['language-ts'] },
            },
          ],
        },
      ],
    };

    mockVisit.mock.mockImplementation((tree, selector, visitor) => {
      if (selector === 'element') {
        visitor(parent.children[0], 0, parent);
      }
    });

    (await rehypeShikiji())(mockTree);
    assert.ok(parent.children.some(child => child.tagName === 'CodeTabs'));
  });

  it('does not crash on a <pre> element with no children', async () => {
    const parent = {
      children: [{ tagName: 'pre', children: [] }],
    };

    mockVisit.mock.mockImplementation((tree, selector, visitor) => {
      if (selector === 'element') {
        visitor(parent.children[0], 0, parent);
      }
    });

    (await rehypeShikiji())(mockTree);
    assert.strictEqual(parent.children.length, 1);
  });

  const createPre = (lang, displayName) => ({
    type: 'element',
    tagName: 'pre',
    children: [
      {
        type: 'element',
        tagName: 'code',
        ...(displayName && { data: { meta: `displayName="${displayName}"` } }),
        properties: { className: [`language-${lang}`] },
        children: [],
      },
    ],
  });

  const mockHighlighter = {
    highlightToHast: mock.fn((_code, lang) => ({
      children: [
        {
          type: 'element',
          tagName: 'pre',
          properties: { class: `shiki language-${lang}` },
          children: [],
        },
      ],
    })),
  };

  const mockRootVisit = () => {
    mockVisit.mock.mockImplementation((root, selector, visitor) => {
      if (selector === 'element') {
        for (let i = 0; i < root.children.length; i++) {
          const child = root.children[i];
          if (child.type === 'element') {
            visitor(child, i, root);
          }
        }
      }
    });
  };

  it('splits sequential code blocks into separate CodeTabs when languages repeat', async () => {
    const tree = {
      type: 'root',
      children: [
        createPre('cjs'),
        { type: 'text', value: '\n' },
        createPre('mjs'),
        { type: 'text', value: '\n' },
        createPre('cjs'),
        { type: 'text', value: '\n' },
        createPre('mjs'),
      ],
    };

    mockRootVisit();

    (await rehypeShikiji({ highlighter: mockHighlighter }))(tree);

    assert.strictEqual(tree.children.length, 2);
    assert.strictEqual(tree.children[0].tagName, 'CodeTabs');
    assert.strictEqual(tree.children[0].properties.languages, 'cjs|mjs');
    assert.strictEqual(tree.children[1].tagName, 'CodeTabs');
    assert.strictEqual(tree.children[1].properties.languages, 'cjs|mjs');
  });

  it('does not merge consecutive same-language blocks without displayName', async () => {
    const tree = {
      type: 'root',
      children: [
        createPre('js'),
        { type: 'text', value: '\n' },
        createPre('js'),
      ],
    };

    mockRootVisit();

    (await rehypeShikiji({ highlighter: mockHighlighter }))(tree);

    assert.strictEqual(tree.children.length, 3);
    assert.strictEqual(tree.children[0].tagName, 'pre');
    assert.strictEqual(tree.children[2].tagName, 'pre');
  });

  it('groups same-language blocks when displayNames are distinct', async () => {
    const tree = {
      type: 'root',
      children: [
        createPre('js', 'Server'),
        { type: 'text', value: '\n' },
        createPre('js', 'Tests'),
      ],
    };

    mockRootVisit();

    (await rehypeShikiji({ highlighter: mockHighlighter }))(tree);

    assert.strictEqual(tree.children.length, 1);
    assert.strictEqual(tree.children[0].tagName, 'CodeTabs');
    assert.strictEqual(tree.children[0].properties.languages, 'js|js');
    assert.strictEqual(
      tree.children[0].properties.displayNames,
      'Server|Tests'
    );
  });

  it('leaves a trailing repeated-language block standalone after a grouped pair', async () => {
    const tree = {
      type: 'root',
      children: [
        createPre('cjs'),
        { type: 'text', value: '\n' },
        createPre('mjs'),
        { type: 'text', value: '\n' },
        createPre('cjs'),
      ],
    };

    mockRootVisit();

    (await rehypeShikiji({ highlighter: mockHighlighter }))(tree);

    assert.strictEqual(tree.children.length, 2);
    assert.strictEqual(tree.children[0].tagName, 'CodeTabs');
    assert.strictEqual(tree.children[0].properties.languages, 'cjs|mjs');
    assert.strictEqual(tree.children[1].tagName, 'pre');
  });
});
