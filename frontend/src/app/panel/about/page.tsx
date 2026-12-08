import type { Metadata } from 'next';
import Link from 'next/link';
import LogoutButton from '@/components/LogoutButton';
import { t } from '@/i18n';

export const metadata: Metadata = { title: `${t('nav.about')} | ${t('app.name')}` };

export default function AboutPage() {
  return (
    <>
      <h1 className="display-6 fw-bold mb-4">{t('nav.about')}</h1>

      {/* Wejście do ekranu form ćwiczeń z zakładki O mnie (DESIGN: MK-3.5). */}
      <Link
        href="/panel/exercise-types"
        className="card card-body text-decoration-none d-flex flex-row align-items-center justify-content-between gap-2 mb-4"
        style={{ minHeight: '2.75rem' }}
      >
        <div>
          <div className="fw-semibold text-body">{t('exerciseTypes.manageLink')}</div>
          <div className="small text-secondary">{t('exerciseTypes.manageDescription')}</div>
        </div>
        <span className="text-primary fs-5" aria-hidden="true">
          ›
        </span>
      </Link>

      <LogoutButton className="mt-4" />
    </>
  );
}
