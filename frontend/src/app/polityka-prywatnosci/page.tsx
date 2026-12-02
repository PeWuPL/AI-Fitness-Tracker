import type { Metadata } from 'next';
import Link from 'next/link';
import { t } from '@/i18n';

export const metadata: Metadata = { title: `${t('privacy.title')} | ${t('app.name')}` };

const sections = ['admin', 'scope', 'purpose', 'access', 'retention', 'rights', 'cookies'] as const;

export default function PrivacyPolicyPage() {
  return (
    <main className="container py-4">
      <Link href="/" className="link-secondary d-inline-block mb-3">
        ← {t('privacy.back')}
      </Link>
      <h1 className="h3 mb-4">{t('privacy.title')}</h1>
      {sections.map((key) => (
        <section key={key} className="mb-4">
          <h2 className="h5">{t(`privacy.${key}Title`)}</h2>
          <p className="text-secondary">{t(`privacy.${key}Text`)}</p>
        </section>
      ))}
    </main>
  );
}
