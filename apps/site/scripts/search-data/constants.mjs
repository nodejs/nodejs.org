'use strict';

/**
 * Pages that should not be part of the search index
 */
export const EXCLUDED_PAGES = [
  // Blog posts tend to surface in feature searches and direct users
  // to a release announcement rather than to the actual documentation
  'blog/**',
  // The landing page only links to other pages
  'index.mdx',
  // These have the same content as `/download`
  'download/alpha.mdx',
  'download/current.mdx',
];

/**
 * Most of the content of these pages is rendered by React components, and cannot
 * be extracted from their Markdown source. These are indexed as a single entry.
 *
 * @type {Record<string, { title: string; description: string; href?: string }>}
 */
export const COMPONENT_PAGES = {
  '/download': {
    title: 'Download Node.js®',
    description:
      'Download and install the latest LTS or Current release of Node.js for Windows, macOS, and Linux, using an installer, a prebuilt binary, a package manager, or a version manager.',
  },
  '/download/archive': {
    title: 'Node.js® Download Archive',
    // The archive always needs a version
    href: '/download/archive/current',
    description:
      'Download previous releases and older versions of Node.js, including binaries, installers, source code, and changelogs.',
  },
};
