import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import generateSearchData, { getSearchEntries } from '../generate.mjs';

describe('getSearchEntries', () => {
  it('should create an entry for the page and each of its headings', () => {
    const source = `---
title: End-Of-Life
description: What EOL means.
---

# End-Of-Life (EOL)

Intro text.

## EOL Versions

Some **bold** [link](/about).
`;

    assert.deepEqual(getSearchEntries('about/eol.mdx', source), [
      {
        title: 'End-Of-Life (EOL)',
        description: 'What EOL means. Intro text.',
        href: '/about/eol',
        siteSection: 'End-Of-Life (EOL)',
      },
      {
        title: 'EOL Versions',
        description: 'Some bold link.',
        href: '/about/eol#eol-versions',
        siteSection: 'End-Of-Life (EOL)',
      },
    ]);
  });

  it('should fall back to the frontmatter title', () => {
    const [entry] = getSearchEntries(
      'about/index.md',
      '---\ntitle: About\n---\n\nText.\n\n## Heading\n'
    );

    assert.equal(entry.title, 'About');
    assert.equal(entry.href, '/about');
  });

  it('should leave out code and JSX, and separate list items', () => {
    const [entry] = getSearchEntries(
      'about/index.mdx',
      '# About\n\n- one\n- two\n\n```js\ncode();\n```\n\n<List a="b" />\n\n<a\n  style={{ color: "red" }}\n>\n'
    );

    assert.equal(entry.description, 'one two');
  });

  it('should generate unique anchors for repeated headings', () => {
    const entries = getSearchEntries(
      'about/index.md',
      '# About\n\n## Same\n\n## Same\n'
    );

    assert.deepEqual(
      entries.map(({ href }) => href),
      ['/about', '/about#same', '/about#same-1']
    );
  });
});

describe('generateSearchData', () => {
  it('should index the site pages, but not the blog', async () => {
    const hrefs = (await generateSearchData()).map(({ href }) => href);

    assert.ok(hrefs.includes('/about/eol'));
    assert.ok(hrefs.includes('/about/previous-releases'));
    assert.ok(hrefs.includes('/download'));
    assert.ok(hrefs.includes('/download/archive/current'));
    assert.ok(!hrefs.some(href => href.startsWith('/blog')));
  });
});
