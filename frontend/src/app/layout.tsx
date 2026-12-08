import type { Metadata } from 'next';
import CookieBanner from '@/components/CookieBanner';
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
        {/* Globalny UserProvider — stan sesji współdzielony między logowaniem i panelem. */}
        <UserProvider>
          <div className="app-shell">{children}</div>
          <CookieBanner />
        </UserProvider>
      </body>
    </html>
  );
}
