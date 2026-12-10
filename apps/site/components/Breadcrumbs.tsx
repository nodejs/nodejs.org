'use client';

import BreadcrumbsContainer from '@node-core/ui-components/Common/Breadcrumbs';
import { useTranslations } from 'next-intl';

import Link from '#site/components/Link';
import useClientContext from '#site/hooks/useClientContext';
import useMediaQuery from '#site/hooks/useMediaQuery';
import { getBreadcrumbs, getSideNavigation } from '#site/util/navigation';

import type { NavigationKeys } from '#site/types';
import type { FC } from 'react';

type BreadcrumbsProps = {
  navKeys?: Array<NavigationKeys>;
};

const Breadcrumbs: FC<BreadcrumbsProps> = ({ navKeys = [] }) => {
  const t = useTranslations();
  const { pathname } = useClientContext();
  const isMobileScreen = useMediaQuery('(max-width: 639px)');

  const maxLength = isMobileScreen ? 2 : 4;

  return (
    <BreadcrumbsContainer
      links={getBreadcrumbs(getSideNavigation(t, navKeys), pathname)}
      maxLength={maxLength}
      as={Link}
      homeLinkAriaLabel={t('components.common.breadcrumbs.navigateToHome')}
    />
  );
};

export default Breadcrumbs;
