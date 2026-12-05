import { ChevronDownIcon } from '@heroicons/react/24/outline';

import SidebarGroup from '#ui/Containers/Sidebar/SidebarGroup';

import type { FormattedMessage, LinkLike } from '#ui/types';
import type { ComponentProps, FC, PropsWithChildren, RefObject } from 'react';

import styles from './index.module.css';

type SidebarItemType = {
  label: FormattedMessage;
  link: string;
  items?: Array<SidebarItemType>;
};

const flattenItems = (
  items: Array<SidebarItemType>
): Array<SidebarItemType> => {
  return items.flatMap((item: SidebarItemType) =>
    item.items && item.items.length ? flattenItems(item.items) : [item]
  );
};

type SidebarProps = {
  groups: Array<
    Pick<ComponentProps<typeof SidebarGroup>, 'items' | 'groupName'>
  >;
  pathname?: string;
  title: string;
  as?: LinkLike;
  placeholder?: string;
  ref?: RefObject<HTMLElement | null>;
};

const SideBar: FC<PropsWithChildren<SidebarProps>> = ({
  groups,
  pathname,
  title,
  as,
  children,
  placeholder,
  ...props
}) => {
  const currentItem = groups
    .flatMap(({ items }) => flattenItems(items as Array<SidebarItemType>))
    .find(item => pathname === item.link);

  return (
    <aside {...props} className={styles.wrapper}>
      {children}

      {groups.length > 0 && (
        // On mobile, the navigation collapses behind a disclosure. On larger
        // screens, the disclosure is always expanded and its summary hidden.
        <details className={styles.navigation}>
          <summary>
            <span>{currentItem?.label ?? placeholder ?? title}</span>
            <ChevronDownIcon />
          </summary>

          <div className={styles.groups}>
            {groups.map(({ groupName, items }) => (
              <SidebarGroup
                key={groupName.toString()}
                groupName={groupName}
                items={items}
                pathname={pathname}
                as={as}
              />
            ))}
          </div>
        </details>
      )}
    </aside>
  );
};

export default SideBar;
