import type { Metadata } from 'next';
import CookieBanner from '@/components/CookieBanner';
import { ToastProvider } from '@/components/ToastProvider';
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
        {/* Globalny ToastProvider — powiadomienia działają w części publicznej i panelu. */}
        <ToastProvider>
          <div className="app-shell">{children}</div>
          <CookieBanner />
        </ToastProvider>
      </body>
    </html>
  );
}
