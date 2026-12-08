import type { Metadata } from 'next';
import LogoutButton from '@/components/LogoutButton';
import { t } from '@/i18n';

export const metadata: Metadata = { title: `${t('nav.about')} | ${t('app.name')}` };

export default function AboutPage() {
  return (
    <>
      <h1 className="display-6 fw-bold mb-4">{t('nav.about')}</h1>
      <LogoutButton className="mt-4" />
    </>
  );
}
