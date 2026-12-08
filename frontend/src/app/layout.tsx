import type { Metadata } from 'next';
import CookieBanner from '@/components/CookieBanner';
import { ToastProvider } from '@/components/ToastProvider';
import { UserProvider } from '@/components/UserProvider';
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
        {/* Globalne konteksty sesji i powiadomień działają w części publicznej i w panelu. */}
        <ToastProvider>
          <UserProvider>
            <div className="app-shell">{children}</div>
            <CookieBanner />
          </UserProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
