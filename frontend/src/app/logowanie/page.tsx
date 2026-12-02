import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { t } from '@/i18n';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: `${t('auth.loginTitle')} | ${t('app.name')}` };

export default function LoginPage() {
  return (
    <main className="container py-4">
      <Link href="/" className="link-secondary d-inline-block mb-3">
        ← {t('auth.backHome')}
      </Link>
      <h1 className="h3 fw-bold mb-4">{t('auth.loginTitle')}</h1>
      <div className="card card-body mb-3">
        <Suspense fallback={<p className="text-secondary mb-0">{t('common.loading')}</p>}>
          <LoginForm />
        </Suspense>
      </div>
      <p className="text-center text-secondary mb-0">
        {t('auth.noAccount')}{' '}
        <Link href="/rejestracja" className="link-primary">
          {t('auth.register')}
        </Link>
      </p>
    </main>
  );
}
