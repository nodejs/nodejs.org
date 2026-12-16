'use client';

import LanguageDropdownContainer from '@node-core/ui-components/Common/LanguageDropDown';

import { useRouter, usePathname } from '#site/navigation.mjs';

import type { ComponentProps, FC } from 'react';

type LanguageDropdownProps = Omit<
  ComponentProps<typeof LanguageDropdownContainer>,
  'onChange'
>;

const LanguageDropdown: FC<LanguageDropdownProps> = props => {
  const { replace } = useRouter();
  const pathname = usePathname();

  return (
    <LanguageDropdownContainer
      onChange={({ code }) => replace(pathname!, { locale: code })}
      {...props}
    />
  );
};

export default LanguageDropdown;
