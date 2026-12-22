import { defaultLocale } from '@node-core/website-i18n';
import { notFound, redirect } from 'next/navigation';

import provideReleaseData from '#site/next-data/providers/releaseData';
import provideReleaseVersions from '#site/next-data/providers/releaseVersions';
import { ENABLE_STATIC_EXPORT } from '#site/next.constants.mjs';
import * as basePage from '#site/next.dynamic.page.mjs';

import type { DynamicParams } from '#site/types';
import type { FC } from 'react';

type PageParams = DynamicParams<{ version: string }>;

// This is the default Viewport Metadata
// @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport#generateviewport-function
export const generateViewport = basePage.generateViewport;

// This generates each page's HTML Metadata
// @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
export const generateMetadata = basePage.generateMetadata;

// Generates all possible static paths based on the locales and environment configuration
// - Returns an empty array if static export is disabled (`ENABLE_STATIC_EXPORT` is false)
// - If `ENABLE_STATIC_EXPORT_LOCALE` is true, generates paths for all available locales
// - Otherwise, generates paths only for the default locale
// @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
export const generateStaticParams = async () => {
  // Return an empty array if static export is disabled
  if (!ENABLE_STATIC_EXPORT) {
    return [];
  }

  const versions = await provideReleaseVersions();

  return versions.map(version => ({
    locale: defaultLocale.code,
    version,
  }));
};

// This method parses the current pathname and does any sort of modifications needed on the route
// then it proceeds to retrieve the Markdown file and parse the MDX Content into a React Component
// finally it returns (if the locale and route are valid) the React Component with the relevant context
// and attached context providers for rendering the current page
const getPage: FC<PageParams> = async props => {
  const { version } = await props.params;

  // Gets the current full pathname for a given path
  const [locale, pathname] = await basePage.getLocaleAndPath(version);

  const releaseData = await provideReleaseData();

  // Redirects a major version (e.g. v22) to its latest release
  const majorRelease = releaseData.find(({ major }) => version === `v${major}`);

  if (majorRelease) {
    redirect(`/${locale}/download/archive/${majorRelease.versionWithPrefix}`);
  }

  if (version === 'current') {
    // There's no Current release while the next major is in its Alpha phase
    const release =
      releaseData.find(release => release.status === 'Current') ??
      releaseData.find(release => release.status === 'LTS');

    redirect(`/${locale}/download/archive/${release?.versionWithPrefix}`);
  }

  const versions = await provideReleaseVersions();

  // Verifies if the current route is a dynamic route
  const isDynamicRoute = versions.includes(pathname);

  // Gets the Markdown content and context for Download Archive pages
  const [content, context] = await basePage.getMarkdownContext({
    locale,
    pathname: 'download/archive',
  });

  // If this isn't a valid dynamic route for archive version or there's no markdown
  //  file for this, then we fail as not found as there's nothing we can do.
  if (isDynamicRoute && context.filename) {
    return basePage.renderPage({
      content,
      layout: context.frontmatter.layout!,
      context: { ...context, pathname: `/download/archive/${pathname}` },
    });
  }

  return notFound();
};

// Enforces that this route is used as static rendering
// Except whenever on the Development mode as we want instant-refresh when making changes
// @see https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config#dynamic
export const dynamic = 'force-static';

// Ensures that this endpoint is invalidated and re-executed every X minutes
// so that when new deployments happen, the data is refreshed
// @see https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config#revalidate
export const revalidate = 300;

export default getPage;
