import Link from 'next/link';
import { t } from '@/i18n';

const features = ['log', 'charts', 'history', 'goals'] as const;

export default function Home() {
  return (
    <>
      <header className="container d-flex align-items-center justify-content-between py-3">
        <span className="fw-bold text-primary">{t('app.name')}</span>
        <nav className="d-flex gap-2" aria-label="Konto">
          <Link href="/logowanie" className="btn btn-outline-primary btn-sm">
            {t('auth.login')}
          </Link>
          <Link href="/rejestracja" className="btn btn-primary btn-sm">
            {t('auth.register')}
          </Link>
        </nav>
      </header>
      <main className="container py-4">
        <section className="mb-5">
          <h1 className="display-6 fw-bold">{t('landing.title')}</h1>
          <p className="lead text-secondary">{t('landing.lead')}</p>
        </section>
        <section aria-labelledby="features-title">
          <h2 id="features-title" className="h5 mb-3">
            {t('landing.featuresTitle')}
          </h2>
          <ul className="list-unstyled d-grid gap-2">
            {features.map((key) => (
              <li key={key} className="card card-body">
                {t(`landing.features.${key}`)}
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer className="container py-4 text-center">
        <Link href="/polityka-prywatnosci" className="link-secondary">
          {t('cookies.policyLink')}
        </Link>
      </footer>
    </>
  );
}
