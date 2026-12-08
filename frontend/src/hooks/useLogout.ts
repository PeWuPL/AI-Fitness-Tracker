'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { t } from '@/i18n';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';

/** Obsługa wylogowania (SRS: WF-10.4): POST /api/logout + przekierowanie na /login. */
export function useLogout(onLoggedOut?: () => void) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function logout() {
    setError(null);
    setSubmitting(true);
    try {
      await api.post('/api/logout');
      onLoggedOut?.();
      router.replace('/login');
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 401) {
        onLoggedOut?.();
        router.replace('/login');
        router.refresh();
        return;
      }
      if (!(err instanceof ApiError)) {
        setError(t('errors.generic'));
      } else if (err.status === null) {
        setError(t('errors.network'));
      } else {
        setError(err.message || t('errors.generic'));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return { logout, submitting, error };
}
