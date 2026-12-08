import { Suspense } from 'react';
import type { Metadata } from 'next';
import { t } from '@/i18n';
import ActivityForm from './ActivityForm';

export const metadata: Metadata = { title: `${t('nav.record')} | ${t('app.name')}` };

export default function RecordPage() {
  return (
    <>
      <h1 className="display-6 fw-bold mb-4">{t('nav.record')}</h1>
      <Suspense fallback={<p className="text-secondary">{t('common.loading')}</p>}>
        <ActivityForm />
      </Suspense>
    </>
  );
}
