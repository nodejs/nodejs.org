'use client';

import SearchBox from '@node-core/ui-components/Common/Search';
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

const loadExternalDocs = async (
  prefix: string,
  url: string
): Promise<Array<OramaDoc>> => {
  const response = await fetch(url);
  const db = (await response.json()) as SerializedOramaDb;

  return Object.values(addPrefixToDocs(db, prefix).docs.docs);
};

const loadSiteDocs = async (locale: string): Promise<Array<OramaDoc>> => {
  const response = await fetch(SEARCH_DATA_URL);
  const entries = (await response.json()) as Array<SearchEntry>;

  return entries.map(entry => ({
    ...entry,
    href: `${BASE_PATH}/${locale}${entry.href}`,
  }));
};

const loadOrama = async (db: AnyOrama, locale: string): Promise<void> => {
  const docs = await Promise.all([
    loadSiteDocs(locale),
    ...Object.entries(ORAMA_DB_URLS).map(([prefix, url]) =>
      loadExternalDocs(prefix, url)
    ),
  ]);

  await insertMultiple(db, docs.flat() as Array<never>);
};

export const useOrama = (locale: string) =>
  useMemo(() => {
    let loadPromise: Promise<void> | null = null;

    const db = create({
      schema: {
        title: 'string',
        description: 'string',
        href: 'string',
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
