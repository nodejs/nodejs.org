import { defaultLocale } from '@node-core/website-i18n';
import { getLocale } from 'next-intl/server';

import { getClientContext } from '#site/client-context';
import WithNodeRelease from '#site/components/withNodeRelease';
import provideDownloadSnippets from '#site/next-data/providers/downloadSnippets';
import {
  ReleaseProvider,
  ReleasesProvider,
} from '#site/providers/releaseProvider';

import type { NodeRelease, NodeReleaseStatus } from '../types';
import type { FC, PropsWithChildren } from 'react';

type DownloadSectionProps = PropsWithChildren<{
  releases: Array<NodeRelease>;
}>;

// Ignore translatable comments and blank lines when comparing snippet commands.
const normalizeSnippetCommands = (content: string) =>
  content
    .split(/\r?\n/)
    .filter(line => line.trim() && !line.trimStart().startsWith('#'))
    .map(line =>
      line
        // Keep the opening backtick when removing a template's first comment.
        .replace(/^([ \t]*`)#[^`\\]*$/, '$1')
        // Ignore inline comments after Node.js and npm version checks.
        .replace(/^([ \t]*(?:node|npm) -v)[ \t]+#.*$/, '$1')
    )
    .join('\n');

const DownloadSection: FC<DownloadSectionProps> = async ({
  releases,
  children,
}) => {
  const locale = await getLocale();

  const snippets = await provideDownloadSnippets();

  const localeSnippets = snippets.get(locale) ?? [];

  // By default the translated languages do not contain all the download snippets
  // Hence we always merge any translated snippet with the fallbacks for missing snippets
  const fallbackSnippets = snippets.get(defaultLocale.code) ?? [];

  const { pathname } = getClientContext();

  // Exclude outdated translations so the merge can use their English snippets.
  const currentLocaleSnippets = localeSnippets.filter(snippet => {
    const fallback = fallbackSnippets.find(s => s.name === snippet.name);
    return (
      !fallback ||
      normalizeSnippetCommands(snippet.content) ===
        normalizeSnippetCommands(fallback.content)
    );
  });

  // Some available translations do not have download snippets translated or have them partially translated
  // This aims to merge the available translated snippets with the fallback snippets
  const memoizedSnippets = fallbackSnippets
    .filter(
      snippet => !currentLocaleSnippets.some(s => s.name === snippet.name)
    )
    .concat(currentLocaleSnippets);

  // Decides which initial release to use based on the current pathname
  const initialRelease: Array<NodeReleaseStatus> = pathname.endsWith('/alpha')
    ? ['Alpha', 'Current', 'LTS']
    : pathname.endsWith('/current')
      ? ['Current', 'LTS']
      : ['LTS'];

  return (
    <WithNodeRelease status={initialRelease}>
      {({ release }) => (
        <ReleasesProvider releases={releases} snippets={memoizedSnippets}>
          <ReleaseProvider initialRelease={release}>{children}</ReleaseProvider>
        </ReleasesProvider>
      )}
    </WithNodeRelease>
  );
};

export default DownloadSection;
