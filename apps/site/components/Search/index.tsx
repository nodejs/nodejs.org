'use client';

import SearchBox from '@node-core/ui-components/Common/Search';
import { defaultLocale } from '@node-core/website-i18n';
import { create, insertMultiple, search } from '@orama/orama';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo } from 'react';

import useDetectOS from '#site/hooks/useDetectOS';
import {
  BASE_PATH,
  ORAMA_DB_URLS,
  SEARCH_DATA_URL,
} from '#site/next.constants.mjs';

import type { SearchEntry } from '#site/types';
import type { OramaCloud } from '@orama/core';
import type { AnyOrama } from '@orama/orama';
import type { FC } from 'react';

type OramaDoc = { href: string } & Record<string, unknown>;

type SerializedOramaDb = {
  docs: {
    docs: Record<string, OramaDoc>;
  };
};

export const addPrefixToDocs = <T extends SerializedOramaDb>(
  db: T,
  prefix: string
): T => {
  const prefixedDocs: Record<string, OramaDoc> = {};

  for (const [id, doc] of Object.entries(db.docs.docs)) {
    prefixedDocs[id] = { ...doc, href: `${prefix}${doc.href}` };
  }

  return {
    ...db,
    docs: { ...db.docs, docs: prefixedDocs },
  };
};

const fetchJson = async <T,>(url: string): Promise<T> => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.json() as Promise<T>;
};

const loadExternalDocs = async (
  prefix: string,
  url: string
): Promise<Array<OramaDoc>> => {
  const db = await fetchJson<SerializedOramaDb>(url);

  return Object.values(addPrefixToDocs(db, prefix).docs.docs);
};

const loadSiteDocs = async (locale: string): Promise<Array<OramaDoc>> => {
  const entries = await fetchJson<Array<SearchEntry>>(SEARCH_DATA_URL);

  return entries.map(entry => {
    // The anchors are generated from the English headings,
    // and do not exist on pages with translated headings
    const href =
      locale === defaultLocale.code ? entry.href : entry.href.split('#')[0];

    return { ...entry, href: `${BASE_PATH}/${locale}${href}` };
  });
};

const loadOrama = async (db: AnyOrama, locale: string): Promise<void> => {
  const results = await Promise.allSettled([
    loadSiteDocs(locale),
    ...Object.entries(ORAMA_DB_URLS).map(([prefix, url]) =>
      loadExternalDocs(prefix, url)
    ),
  ]);

  const docs = results.flatMap(result =>
    result.status === 'fulfilled' ? result.value : []
  );

  await insertMultiple(db, docs as Array<never>);
};

export const useOrama = (locale: string) =>
  useMemo(() => {
    let loadPromise: Promise<void> | null = null;

    const db = create({
      // `href` is left out, as searches would otherwise match parts of the URL
      schema: {
        title: 'string',
        description: 'string',
        siteSection: 'string',
      },
    });

    // @ts-expect-error We are overriding a method, an error is expected.
    db.search = async options => {
      await (loadPromise ??= loadOrama(db, locale));
      return search(db, options);
    };

    return db;
  }, [locale]) as unknown as OramaCloud;

const Search: FC = () => {
  const t = useTranslations();
  const locale = useLocale();
  const client = useOrama(locale);
  const { os } = useDetectOS();
  const openShortcutLabel =
    os === 'LOADING' ? undefined : os === 'MAC' ? '⌘ K' : 'Ctrl K';

  return (
    <SearchBox
      client={client}
      closeShortcutLabel={t('components.search.keyboardShortcuts.close')}
      navigateShortcutLabel={t('components.search.keyboardShortcuts.navigate')}
      noResultsTitle={t('components.search.noResultsFoundFor')}
      placeholder={t('components.search.searchPlaceholder')}
      selectShortcutLabel={t('components.search.keyboardShortcuts.select')}
      openShortcutLabel={openShortcutLabel}
    />
  );
};

export default Search;
