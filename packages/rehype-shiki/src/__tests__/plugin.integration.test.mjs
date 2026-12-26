import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';

import rehypeShikiji from '../plugin.mjs';

const createPre = (lang, displayName, code = 'const x = 1;') => ({
  type: 'element',
  tagName: 'pre',
  children: [
    {
      type: 'element',
      tagName: 'code',
      ...(displayName && { data: { meta: `displayName="${displayName}"` } }),
      properties: { className: [`language-${lang}`] },
      children: [{ type: 'text', value: code }],
    },
  ],
});

const createMockHighlighter = () => ({
  highlightToHast: mock.fn((code, lang) => ({
    children: [
      {
        type: 'element',
        tagName: 'pre',
        properties: { class: `shiki ${lang}` },
        children: [{ type: 'text', value: code }],
      },
    ],
  })),
});

describe('rehypeShikiji integration (real unist-util-visit)', () => {
  it('splits repeated cjs/mjs pairs into two CodeTabs and highlights their children', async () => {
    const highlighter = createMockHighlighter();
    const tree = {
      type: 'root',
      children: [
        createPre('cjs', undefined, 'const first = 1;'),
        { type: 'text', value: '\n' },
        createPre('mjs', undefined, 'const second = 2;'),
        { type: 'text', value: '\n' },
        createPre('cjs', undefined, 'const third = 3;'),
        { type: 'text', value: '\n' },
        createPre('mjs', undefined, 'const fourth = 4;'),
      ],
    };

    (await rehypeShikiji({ highlighter }))(tree);

    assert.strictEqual(tree.children.length, 2);
    assert.strictEqual(tree.children[0].tagName, 'CodeTabs');
    assert.strictEqual(tree.children[0].properties.languages, 'cjs|mjs');
    assert.deepStrictEqual(
      tree.children[0].children.map(pre => pre.children[0].value),
      ['const first = 1;', 'const second = 2;']
    );

    assert.strictEqual(tree.children[1].tagName, 'CodeTabs');
    assert.strictEqual(tree.children[1].properties.languages, 'cjs|mjs');
    assert.deepStrictEqual(
      tree.children[1].children.map(pre => pre.children[0].value),
      ['const third = 3;', 'const fourth = 4;']
    );
    assert.strictEqual(highlighter.highlightToHast.mock.calls.length, 4);
  });

  it('keeps consecutive same-language blocks standalone and highlights both', async () => {
    const highlighter = createMockHighlighter();
    const tree = {
      type: 'root',
      children: [
        createPre('js', undefined, 'const a = 1;'),
        { type: 'text', value: '\n' },
        createPre('js', undefined, 'const b = 2;'),
      ],
    };

    (await rehypeShikiji({ highlighter }))(tree);

    assert.strictEqual(tree.children.length, 3);
    assert.strictEqual(tree.children[0].tagName, 'pre');
    assert.strictEqual(tree.children[2].tagName, 'pre');
    assert.strictEqual(highlighter.highlightToHast.mock.calls.length, 2);
  });

  it('groups same-language blocks with distinct displayNames and preserves order', async () => {
    const highlighter = createMockHighlighter();
    const tree = {
      type: 'root',
      children: [
        createPre('js', 'Server', 'const server = true;'),
        { type: 'text', value: '\n' },
        createPre('js', 'Tests', 'const tests = true;'),
      ],
    };

    (await rehypeShikiji({ highlighter }))(tree);

    assert.strictEqual(tree.children.length, 1);
    assert.strictEqual(tree.children[0].tagName, 'CodeTabs');
    assert.strictEqual(tree.children[0].properties.languages, 'js|js');
    assert.strictEqual(
      tree.children[0].properties.displayNames,
      'Server|Tests'
    );
    assert.deepStrictEqual(
      tree.children[0].children.map(pre => pre.children[0].value),
      ['const server = true;', 'const tests = true;']
    );
    assert.strictEqual(highlighter.highlightToHast.mock.calls.length, 2);
  });
});
