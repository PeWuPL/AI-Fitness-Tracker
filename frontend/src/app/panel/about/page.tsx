import type { Metadata } from 'next';
import { t } from '@/i18n';

export const metadata: Metadata = { title: `${t('nav.about')} | ${t('app.name')}` };

export default function AboutPage() {
  return <h1 className="display-6 fw-bold">{t('nav.about')}</h1>;
}
