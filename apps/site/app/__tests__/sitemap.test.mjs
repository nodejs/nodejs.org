import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';

// These modules contain JSX, which cannot be loaded from `.mjs` files in unit tests
mock.module('#site/mdx/compiler.mjs', { defaultExport: () => {} });
mock.module('#site/mdx/components.mjs', { defaultExport: {} });

const { BASE_URL, BASE_PATH } = await import('#site/next.constants.mjs');
const { dynamicRouter } = await import('#site/next.dynamic.mjs');
const { default: sitemap } = await import('#site/app/sitemap.ts');

const baseUrl = `${BASE_URL}${BASE_PATH}/en`;

describe('sitemap', () => {
  it('keeps the dots of page names', async () => {
    const urls = (await sitemap()).map(({ url }) => url);

    assert.ok(urls.includes(`${baseUrl}/blog/release/v22.0.0`));
    assert.ok(!urls.includes(`${baseUrl}/blog/release/v220.0`));
  });

  it('lists only routes that resolve to a file', async () => {
    for (const route of await dynamicRouter.getAllRoutes()) {
      const { filename } = await dynamicRouter.getMarkdownFile('en', route);

      assert.ok(filename, `no file found for ${route}`);
    }
  });

  it('resolves the root page without listing it as a route', async () => {
    const routes = await dynamicRouter.getAllRoutes();
    const { filename } = await dynamicRouter.getMarkdownFile('en', '');

    assert.ok(!routes.includes('') && !routes.includes('.'));
    assert.match(filename, /^index\.mdx?$/);
  });
});
