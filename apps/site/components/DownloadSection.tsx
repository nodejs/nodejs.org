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

const DownloadSection: FC<DownloadSectionProps> = async ({
  releases,
  children,
}) => {
  const snippets = await provideDownloadSnippets();

  const { pathname } = getClientContext();

  // Decides which initial release to use based on the current pathname
  const initialRelease: Array<NodeReleaseStatus> = pathname.endsWith('/alpha')
    ? ['Alpha', 'Current', 'LTS']
    : pathname.endsWith('/current')
      ? ['Current', 'LTS']
      : ['LTS'];

  return (
    <WithNodeRelease status={initialRelease}>
      {({ release }) => (
        <ReleasesProvider releases={releases} snippets={snippets}>
          <ReleaseProvider initialRelease={release}>{children}</ReleaseProvider>
        </ReleasesProvider>
      )}
    </WithNodeRelease>
  );
};

export default DownloadSection;
