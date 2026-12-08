import type { Metadata } from 'next';
import { t } from '@/i18n';

export const metadata: Metadata = { title: `${t('nav.record')} | ${t('app.name')}` };

export default function RecordPage() {
  return <h1 className="display-6 fw-bold">{t('nav.record')}</h1>;
}
