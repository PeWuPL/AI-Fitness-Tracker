'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { t } from '@/i18n';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';

type LogoutButtonProps = {
  /** Opcjonalny callback (np. wyczyszczenie kontekstu sesji po stronie klienta). */
  onLoggedOut?: () => void;
  className?: string;
};

/** Przycisk wylogowania (SRS: WF-10.4). */
export default function LogoutButton({ onLoggedOut, className }: LogoutButtonProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    setError(null);
    setSubmitting(true);
    try {
      await api.post('/api/logout');
      onLoggedOut?.();
      router.replace('/logowanie');
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 401) {
        onLoggedOut?.();
        router.replace('/logowanie');
        router.refresh();
        return;
      }
      if (err instanceof ApiError && err.status === null) {
        setError(t('errors.network'));
      } else if (err instanceof ApiError) {
        setError(err.message || t('errors.generic'));
      } else {
        setError(t('errors.generic'));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={className}>
      {error && (
        <div role="alert" className="alert alert-danger py-2 mb-2">
          {error}
        </div>
      )}
      <button
        type="button"
        className="btn btn-outline-danger w-100 py-2"
        onClick={handleLogout}
        disabled={submitting}
      >
        {submitting ? t('auth.logoutSubmitting') : t('auth.logout')}
      </button>
    </div>
  );
}
