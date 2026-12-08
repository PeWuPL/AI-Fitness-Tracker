'use client';

import { type FormEvent, useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@/components/UserProvider';
import { t } from '@/i18n';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { isSafeRedirectPath } from '@/lib/auth/session';
import type { LoginRequest } from '@/types';
import {
  applyServerLockout,
  clearLockout,
  getServerLockoutSnapshot,
  MAX_FAILED_ATTEMPTS,
  readLockoutState,
  recordFailedAttempt,
  subscribeLockout,
} from '../lockout';

export type LoginFieldErrors = {
  email?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useUser();
  const justRegistered = searchParams.get('registered') === '1';
  const sessionExpired = searchParams.get('expired') === '1';
  const nextParam = searchParams.get('next');
  const redirectTarget = isSafeRedirectPath(nextParam) ? nextParam : '/panel';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const lockout = useSyncExternalStore(
    subscribeLockout,
    readLockoutState,
    getServerLockoutSnapshot,
  );
  const [now, setNow] = useState(() => Date.now());

  const remainingMs = lockout.lockedUntil !== null ? Math.max(0, lockout.lockedUntil - now) : 0;
  const isLocked = remainingMs > 0;

  useEffect(() => {
    if (lockout.lockedUntil === null) return;
    const lockedUntil = lockout.lockedUntil;
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= lockedUntil) {
        clearLockout();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [lockout.lockedUntil]);

  function updateEmail(value: string) {
    setEmail(value);
    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
    if (formError) setFormError(null);
  }

  function updatePassword(value: string) {
    setPassword(value);
    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
    if (formError) setFormError(null);
  }

  function validate(): LoginFieldErrors {
    const errors: LoginFieldErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = t('auth.validation.emailRequired');
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = t('auth.validation.emailInvalid');
    }
    if (!password) {
      errors.password = t('auth.validation.passwordRequired');
    }
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLocked) return;

    setFormError(null);
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const payload: LoginRequest = { email: email.trim(), password };

    setSubmitting(true);
    try {
      await api.post('/api/login', payload);
      clearLockout();
      await refreshSession();
      // Next.js zachowuje stan opuszczonej strony, więc dane logowania trzeba wyczyścić.
      setEmail('');
      setPassword('');
      router.push(redirectTarget);
    } catch (error: unknown) {
      if (!(error instanceof ApiError)) {
        setFormError(t('errors.generic'));
      } else if (error.status === null) {
        setFormError(t('errors.network'));
      } else if (error.status === 429) {
        const current = Date.now();
        setNow(current);
        applyServerLockout(undefined, current);
        setFormError(null);
      } else if (error.status === 401 || error.status === 400) {
        const current = Date.now();
        setNow(current);
        const next = recordFailedAttempt(lockout, current);
        setFormError(next.lockedUntil ? null : t('auth.invalidCredentials'));
      } else {
        setFormError(error.message || t('errors.generic'));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return {
    email,
    password,
    fieldErrors,
    formError,
    submitting,
    justRegistered,
    sessionExpired,
    isLocked,
    remainingMs,
    attempts: lockout.attempts,
    attemptsRemaining: Math.max(0, MAX_FAILED_ATTEMPTS - lockout.attempts),
    updateEmail,
    updatePassword,
    handleSubmit,
  };
}
