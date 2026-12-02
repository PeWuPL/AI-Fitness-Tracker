import type { Metadata } from 'next';
import '../styles/theme.scss';
import './globals.css';

export const metadata: Metadata = {
  title: 'SAMOZAMYKACZ',
  description: 'Aplikacja do rejestrowania aktywności fizycznej',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pl" data-bs-theme="dark">
      <body>
        <div className="app-shell">{children}</div>
      </body>
    </html>
  );
}
