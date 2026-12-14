import BreadcrumbItem from '#ui/Common/Breadcrumbs/BreadcrumbItem';

import type { BreadcrumbVisibility } from '#ui/Common/Breadcrumbs/BreadcrumbItem';
import type { FC } from 'react';

type BreadcrumbTruncatedItemProps = {
  visibility?: Extract<BreadcrumbVisibility, 'visible' | 'mobileOnly'>;
};

const BreadcrumbTruncatedItem: FC<BreadcrumbTruncatedItemProps> = ({
  visibility = 'visible',
}) => (
  <BreadcrumbItem disableMicrodata visibility={visibility}>
    <button disabled>…</button>
  </BreadcrumbItem>
);

export default BreadcrumbTruncatedItem;
