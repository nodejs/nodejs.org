import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { BASE_URL, BASE_PATH } from '#site/next.constants.mjs';
import { siteConfig } from '#site/next.json.mjs';

import { generateWebsiteFeeds } from '../feeds';

const base = `${BASE_URL}${BASE_PATH}/en`;
const dcNamespace = 'http://purl.org/dc/elements/1.1/';

const parseXml = xml => new DOMParser().parseFromString(xml, 'text/xml');

describe('generateWebsiteFeeds', () => {
  it('generates website feeds with correct data', () => {
    const blogData = {
      posts: [
        {
          slug: '/post-1',
          title: 'Post 1',
          author: 'Jane Doe',
          date: '2025-04-18',
          categories: ['all'],
        },
      ],
    };

    const result = generateWebsiteFeeds(blogData);
    assert.equal(result.size, 3);

    const blogFeed = result.get('blog.xml');
    assert.deepEqual(blogFeed.options, {
      id: siteConfig.rssFeeds[0].file,
      title: siteConfig.rssFeeds[0].title,
      language: 'en',
      link: base,
      description: siteConfig.rssFeeds[0].description || '',
    });

    const date = new Date(blogData.posts[0].date);
    assert.deepEqual(blogFeed.items, [
      {
        title: blogData.posts[0].title,
        guid: `${blogData.posts[0].slug}?${date.getTime()}`,
        date,
        link: `${base}${blogData.posts[0].slug}`,
        author: [{ name: blogData.posts[0].author }],
      },
    ]);

    const rss = parseXml(blogFeed.rss2());
    assert.equal(rss.querySelector('parsererror'), null);
    assert.equal(
      rss.querySelector('item').lookupNamespaceURI('dc'),
      dcNamespace
    );
    assert.deepEqual(
      Array.from(
        rss.getElementsByTagNameNS(dcNamespace, 'creator'),
        creator => creator.textContent
      ),
      ['Jane Doe']
    );
    assert.equal(rss.getElementsByTagName('author').length, 0);
  });

  it('keeps multiple authors in byline order', () => {
    const post = {
      slug: '/post-1',
      title: 'Post 1',
      author: 'Jane Doe, John Doe',
      date: '2025-04-18',
      categories: ['all'],
    };
    const feed = generateWebsiteFeeds({
      posts: [post],
    }).get('blog.xml');
    const names = ['Jane Doe', 'John Doe'];

    assert.deepEqual(feed.items[0].author, [
      { name: 'Jane Doe' },
      { name: 'John Doe' },
    ]);

    const rss = parseXml(feed.rss2());
    assert.equal(rss.querySelector('parsererror'), null);
    assert.deepEqual(
      Array.from(
        rss.getElementsByTagNameNS(dcNamespace, 'creator'),
        creator => creator.textContent
      ),
      names
    );
    assert.equal(rss.getElementsByTagName('author').length, 0);

    const atom = parseXml(feed.atom1());
    assert.equal(atom.querySelector('parsererror'), null);
    assert.deepEqual(
      Array.from(
        atom.querySelectorAll('entry > author > name'),
        name => name.textContent
      ),
      names
    );
    assert.deepEqual(JSON.parse(feed.json1()).items[0], {
      url: `${base}${post.slug}`,
      title: post.title,
      date_modified: new Date(post.date).toISOString(),
      author: { name: 'Jane Doe' },
    });
  });

  it('uses the website byline separators and escapes each RSS creator', () => {
    const feed = generateWebsiteFeeds({
      posts: [
        {
          slug: '/post-1',
          title: 'Post 1',
          author:
            '  Máría <admin> (@maria) & O\'Connor > "editor" and Jane Doe; John Doe  ',
          date: '2025-04-18',
          categories: ['all'],
        },
      ],
    }).get('blog.xml');
    const xml = feed.rss2();
    const rss = parseXml(xml);

    assert.equal(rss.querySelector('parsererror'), null);
    assert.deepEqual(
      Array.from(
        rss.getElementsByTagNameNS(dcNamespace, 'creator'),
        creator => creator.textContent
      ),
      ['Máría <admin>', 'O\'Connor > "editor"', 'Jane Doe', 'John Doe']
    );
    assert.match(xml, /<dc:creator>Máría &lt;admin&gt;<\/dc:creator>/);
    assert.equal(rss.getElementsByTagName('admin').length, 0);
    assert.equal(rss.getElementsByTagName('author').length, 0);
  });

  for (const author of [undefined, '', '   ', ', ; & and ', '(@ghost)']) {
    it(`omits author elements for an empty byline: ${JSON.stringify(author)}`, () => {
      const feed = generateWebsiteFeeds({
        posts: [
          {
            slug: '/post-1',
            title: 'Post 1',
            author,
            date: '2025-04-18',
            categories: ['all'],
          },
        ],
      }).get('blog.xml');
      const rss = parseXml(feed.rss2());

      assert.equal(rss.querySelector('parsererror'), null);
      assert.equal(
        rss.getElementsByTagNameNS(dcNamespace, 'creator').length,
        0
      );
      assert.equal(rss.getElementsByTagName('author').length, 0);
      assert.equal(parseXml(feed.atom1()).querySelectorAll('author').length, 0);
      assert.equal(JSON.parse(feed.json1()).items[0].author, undefined);
    });
  }
});
