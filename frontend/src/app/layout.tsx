import type { Metadata } from 'next';
import CookieBanner from '@/components/CookieBanner';
import { t } from '@/i18n';
import '../styles/theme.scss';
import './globals.css';

export const metadata: Metadata = {
  title: t('app.name'),
  description: t('app.tagline'),
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pl" data-bs-theme="dark">
      <body>
        <div className="app-shell">{children}</div>
        <CookieBanner />
      </body>
    </html>
  );
}
