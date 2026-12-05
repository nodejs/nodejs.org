'use client';

import GlowingBackdrop from '@node-core/ui-components/Common/GlowingBackdrop';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';

import Button from '#site/components/Common/Button';
import styles from '#site/layouts/layouts.module.css';

import type { FC } from 'react';

// Loaded once an error happens, as importing the navigation here would
// send it to the browser on every page
const NavBar = dynamic(() => import('#site/components/NavBar'));

const ErrorPage: FC<{ error: Error }> = () => {
  const t = useTranslations();

  // Error boundaries are Client Components, so this cannot use the layouts,
  // whose footer is only rendered on the server
  return (
    <>
      <NavBar />

      <div className={styles.centeredLayout}>
        <GlowingBackdrop />

        <main id="main" tabIndex={-1}>
          <span>500</span>

          <h1 className="special -mt-4 text-center">
            {t('layouts.error.internalServerError.title')}
          </h1>

          <p className="-mt-4 max-w-sm text-center text-lg">
            {t('layouts.error.internalServerError.description')}
          </p>

          <Button href="/">{t('layouts.error.backToHome')}</Button>
        </main>
      </div>
    </>
  );
};

export default ErrorPage;
