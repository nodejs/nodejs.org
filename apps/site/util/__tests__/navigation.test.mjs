import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getBreadcrumbs } from '#site/util/navigation';

describe('getBreadcrumbs', () => {
  const item = (key, link, items = []) => ({ key, label: key, link, items });

  const navigation = [
    item('about', '/about', [
      item('governance', '/about/governance'),
      item('getInvolved', '/about/get-involved', [
        item('events', '/about/get-involved/events'),
      ]),
      item('releases', '/about/previous-releases'),
    ]),
  ];

  it('follows the segments of the pathname through the navigation', () => {
    assert.deepEqual(getBreadcrumbs(navigation, '/about/get-involved/events'), [
      { label: 'about', href: '/about' },
      { label: 'getInvolved', href: '/about/get-involved' },
      { label: 'events', href: '/about/get-involved/events' },
    ]);
  });

  it('matches an item by its link when its key differs from the segment', () => {
    assert.deepEqual(getBreadcrumbs(navigation, '/about/previous-releases'), [
      { label: 'about', href: '/about' },
      { label: 'releases', href: '/about/previous-releases' },
    ]);
  });

  it('returns no breadcrumbs for a pathname outside of the navigation', () => {
    assert.deepEqual(getBreadcrumbs(navigation, '/download'), []);
  });
});
