import NavItem from '@node-core/ui-components/Containers/NavBar/NavItem';
import { useTranslations } from 'next-intl';

import Link from '#site/components/Link';
import {
  OPENJS_FOUNDATION_NAME,
  OPENJS_FOUNDATION_URL,
} from '#site/next.constants.mjs';

import type { FC } from 'react';

type LegalProps = {
  footerLinks: Array<{
    text: string;
    link: string;
    translation: string;
  }>;
};

/**
 * These keys match the following locations, and are kept in sync to lessen duplication:
 * - translation keys within [locale].json components.containers.footer.links
 * - keys within the large [locale].json components.containers.footer.legal paragraph
 * - used directly to find the passed links from navigation.footerLinks
 */
const RICH_TRANSLATION_KEYS = [
  'trademarkPolicy',
  'trademarkList',
  'aiCodingAssistantsPolicy',
  'termsOfUse',
  'privacyPolicy',
  'bylaws',
  'codeOfConduct',
  'cookiePolicy',
];

const FooterLegal: FC<LegalProps> = ({ footerLinks }) => {
  const t = useTranslations();

  /**
   * Takes the footerLinks from navigation constants and returns the link based on the final part of the translation key.
   *
   * Example:     {
      "link": "https://bylaws.openjsf.org/",
      "text": "components.containers.footer.links.bylaws"
    },
   *
   *
   * @param key the final part of a translation string
   * @returns the link URL matching the translation key
   */
  const getLinkFromTranslationKey = (key: string) => {
    return footerLinks.find(link => link.text.split('.').pop() === key)?.link;
  };

  const richComponents = RICH_TRANSLATION_KEYS.reduce(
    (acc, key) => {
      acc[key] = (chunks: React.ReactNode) => (
        <Link href={getLinkFromTranslationKey(key)}>{chunks}</Link>
      );
      return acc;
    },
    {} as Record<string, (text: React.ReactNode) => React.ReactNode>
  );

  // The Foundation name is a trademark, so whatever a locale places within the
  // tag is ignored. Translators still control where it appears in the sentence.
  richComponents.foundationName = () => (
    <Link href={OPENJS_FOUNDATION_URL}>{OPENJS_FOUNDATION_NAME}</Link>
  );

  return (
    <>
      <p>{t.rich('components.containers.footer.legal', richComponents)}</p>

      <p>
        <NavItem
          type="footer"
          href={OPENJS_FOUNDATION_URL}
          as={Link}
          pathname={'/'}
        >
          {OPENJS_FOUNDATION_NAME}
        </NavItem>

        {footerLinks.map(link => (
          <NavItem
            key={link.link}
            type="footer"
            href={link.link}
            as={Link}
            pathname={'/'}
          >
            {link.translation}
          </NavItem>
        ))}
      </p>
    </>
  );
};

export default FooterLegal;
