import BreadcrumbHomeLink from '#ui/Common/Breadcrumbs/BreadcrumbHomeLink';
import BreadcrumbItem from '#ui/Common/Breadcrumbs/BreadcrumbItem';
import BreadcrumbLink from '#ui/Common/Breadcrumbs/BreadcrumbLink';
import BreadcrumbRoot from '#ui/Common/Breadcrumbs/BreadcrumbRoot';
import BreadcrumbTruncatedItem from '#ui/Common/Breadcrumbs/BreadcrumbTruncatedItem';

import type { BreadcrumbVisibility } from '#ui/Common/Breadcrumbs/BreadcrumbItem';
import type { FormattedMessage, LinkLike } from '#ui/types';
import type { FC } from 'react';

export type BreadcrumbLink = {
  label: FormattedMessage;
  href: string | undefined;
};

type BreadcrumbsProps = {
  links: Array<BreadcrumbLink>;
  maxLength?: number;
  /** The length below the `sm` breakpoint, when it differs from `maxLength` */
  mobileMaxLength?: number;
  hideHome?: boolean;
  as: LinkLike;
  homeLinkAriaLabel?: string;
};

// How many leading links have to be hidden for the breadcrumbs to fit `maxLength`
const getHiddenCount = (totalLength: number, maxLength: number) => {
  const lengthOffset = maxLength - totalLength;

  // We add 1 here to take into account of the truncated breadcrumb.
  return lengthOffset < 0 ? Math.abs(lengthOffset) + 1 : 0;
};

const itemVisibility = (
  position: number,
  isLastItem: boolean,
  hiddenCount: number,
  hiddenOnMobileCount: number
): BreadcrumbVisibility => {
  if (isLastItem) {
    return 'visible';
  }

  if (position <= hiddenCount) {
    return 'hidden';
  }

  if (position <= hiddenOnMobileCount) {
    return 'hiddenOnMobile';
  }

  return 'visible';
};

const Breadcrumbs: FC<BreadcrumbsProps> = ({
  links = [],
  maxLength = 5,
  mobileMaxLength = maxLength,
  hideHome = false,
  as = 'a',
  homeLinkAriaLabel,
}) => {
  const totalLength = links.length + +!hideHome;

  const hiddenCount = getHiddenCount(totalLength, maxLength);

  // Mobile hides the same links as larger screens, and possibly more. CSS
  // applies it, since the screen is unknown while rendering on the server.
  const hiddenOnMobileCount = Math.max(
    hiddenCount,
    getHiddenCount(totalLength, mobileMaxLength)
  );

  const items = links.map((link, index, items) => {
    const position = index + 1;
    const isLastItem = index === items.length - 1;

    return (
      <BreadcrumbItem
        key={link.label.toString()}
        visibility={itemVisibility(
          position,
          isLastItem,
          hiddenCount,
          hiddenOnMobileCount
        )}
        hideSeparator={isLastItem}
        position={position + +!hideHome}
      >
        {link.href || isLastItem ? (
          <BreadcrumbLink
            as={as}
            href={link.href || undefined}
            active={isLastItem}
          >
            {link.label}
          </BreadcrumbLink>
        ) : (
          <span className="opacity-70">{link.label}</span>
        )}
      </BreadcrumbItem>
    );
  });

  return (
    <BreadcrumbRoot>
      {!hideHome && (
        <BreadcrumbItem position={1}>
          <BreadcrumbHomeLink as={as} aria-label={homeLinkAriaLabel} />
        </BreadcrumbItem>
      )}
      {hiddenOnMobileCount > 0 && (
        <BreadcrumbTruncatedItem
          visibility={hiddenCount === 0 ? 'mobileOnly' : 'visible'}
        />
      )}
      {items}
    </BreadcrumbRoot>
  );
};

export default Breadcrumbs;
