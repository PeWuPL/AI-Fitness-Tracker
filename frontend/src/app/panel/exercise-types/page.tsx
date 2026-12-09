import type { Metadata } from 'next';
import Link from 'next/link';
import { t } from '@/i18n';
import ExerciseTypesManager from './ExerciseTypesManager';

export const metadata: Metadata = {
  title: `${t('exerciseTypes.title')} | ${t('app.name')}`,
};

/** Ekran zarządzania formami ćwiczeń (SRS: UI-9; DESIGN: MK-0.5, MK-6). */
export default function ExerciseTypesPage() {
  return (
    <>
      <div className="d-flex align-items-center gap-2 mb-4">
        <Link
          href="/panel/about"
          aria-label={t('exerciseTypes.backToAbout')}
          className="btn btn-outline-secondary d-inline-flex align-items-center justify-content-center"
          style={{ minWidth: '2.75rem', minHeight: '2.75rem' }}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 6 9 12l6 6" />
          </svg>
        </Link>
        <h1 className="h3 fw-bold mb-0">{t('exerciseTypes.title')}</h1>
      </div>

      <ExerciseTypesManager />
    </>
  );
}
