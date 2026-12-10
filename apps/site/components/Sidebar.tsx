'use client';

import SidebarContainer from '@node-core/ui-components/Containers/Sidebar';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';

import Link from '#site/components/Link';
import useClientContext from '#site/hooks/useClientContext';
import useScrollToElement from '#site/hooks/useScrollToElement';
import { usePathname } from '#site/navigation.mjs';
import { getSideNavigation } from '#site/util/navigation';

import type { NavigationKeys } from '#site/types';
import type { NavigationItem } from '#site/util/navigation';
import type { FC } from 'react';

type SidebarProps = {
  navKeys: Array<NavigationKeys>;
};

const toGroup = ({ label, items }: NavigationItem) => ({
  groupName: label,
  items,
});

const Sidebar: FC<SidebarProps> = ({ navKeys, ...props }) => {
  const pathname = usePathname()!;
  const t = useTranslations();
  const { frontmatter } = useClientContext();
  const sidebarRef = useRef<HTMLElement>(null);
  const sideNavigation = getSideNavigation(t, navKeys);

  // Preserve sidebar scroll position across navigations
  useScrollToElement('sidebar', sidebarRef);

  // If there's only a single navigation key, use its sub-items as our navigation
  const groupItems =
    navKeys.length === 1 ? sideNavigation[0].items : sideNavigation;

  return (
    <SidebarContainer
      ref={sidebarRef}
      groups={groupItems.map(toGroup)}
      pathname={pathname}
      title={t('components.common.sidebar.title')}
      placeholder={frontmatter?.title}
      as={Link}
      {...props}
    />
  );
};

export default Sidebar;
