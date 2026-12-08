import type { Metadata } from 'next';
import ActivityChartCard from '@/components/charts/ActivityChartCard';
import { t } from '@/i18n';

export const metadata: Metadata = { title: `${t('nav.activity')} | ${t('app.name')}` };

export default function ActivityPage() {
  return (
    <>
      <h1 className="display-6 fw-bold mb-4">{t('nav.activity')}</h1>
      <ActivityChartCard />
    </>
  );
}
