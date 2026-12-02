import type { Metadata } from 'next';
import Link from 'next/link';
import { t } from '@/i18n';
import RegisterForm from './RegisterForm';

export const metadata: Metadata = { title: `${t('auth.registerTitle')} | ${t('app.name')}` };

export default function RegisterPage() {
  return (
    <main className="container py-4">
      <Link href="/" className="link-secondary d-inline-block mb-3">
        ← {t('auth.backHome')}
      </Link>
      <h1 className="h3 fw-bold mb-4">{t('auth.registerTitle')}</h1>
      <div className="card card-body mb-3">
        <RegisterForm />
      </div>
      <p className="text-center text-secondary mb-0">
        {t('auth.haveAccount')}{' '}
        <Link href="/logowanie" className="link-primary">
          {t('auth.login')}
        </Link>
      </p>
    </main>
  );
}
