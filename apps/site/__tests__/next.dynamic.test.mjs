import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it, mock } from 'node:test';

mock.module('../mdx/compiler.mjs', { defaultExport: () => {} });
mock.module('../mdx/components.mjs', { defaultExport: {} });

const { dynamicRouter } = await import('../next.dynamic.mjs');

describe('dynamicRouter.getMarkdownFile', () => {
  it('does not let an unknown locale replace the content of another page', async () => {
    // "endownload" + "" and "en" + "download" used to share a cache key
    await dynamicRouter.getPageMetadata('endownload', '');

    const { source } = await dynamicRouter.getMarkdownFile('en', 'download');

    assert.equal(source, await readFile('pages/en/download/index.mdx', 'utf8'));
  });
});
