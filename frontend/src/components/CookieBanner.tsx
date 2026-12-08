'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { t } from '@/i18n';
import { setConsent, useConsent } from '@/lib/consent';

export default function CookieBanner() {
  const consent = useConsent();
  // Według ścieżki, nie :has() — ukryty panel zostaje w DOM po przejściu na inną stronę.
  const inPanel = usePathname().startsWith('/panel');
  // undefined = przed odczytem po stronie klienta, null = brak decyzji.
  if (consent !== null) return null;

  return (
    <section
      aria-label="Zgoda na pliki cookie"
      className="position-fixed start-50 translate-middle-x w-100 p-3"
      style={{
        bottom: inPanel
          ? 'calc(var(--panel-navigation-height) + env(safe-area-inset-bottom, 0px))'
          : 0,
        maxWidth: 480,
        zIndex: 1080,
      }}
    >
      <div className="card card-body shadow border-primary">
        <p className="mb-2">
          {t('cookies.message')}{' '}
          <Link href="/polityka-prywatnosci" className="link-primary">
            {t('cookies.policyLink')}
          </Link>
        </p>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-primary flex-fill"
            onClick={() => setConsent('accepted')}
          >
            {t('cookies.accept')}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary flex-fill"
            onClick={() => setConsent('rejected')}
          >
            {t('cookies.reject')}
          </button>
        </div>
      </div>
    </section>
  );
}
