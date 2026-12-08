'use client';

import { type FormEvent, useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { t } from '@/i18n';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import type { LoginRequest } from '@/types';
import {
  applyServerLockout,
  clearLockout,
  formatRemainingTime,
  getServerLockoutSnapshot,
  MAX_FAILED_ATTEMPTS,
  readLockoutState,
  recordFailedAttempt,
  subscribeLockout,
} from './lockout';

type LoginFieldErrors = {
  email?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {visible ? (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.3" />
          <path d="M6.6 6.6A17.7 17.7 0 0 0 2 12s3.5 7 10 7a10.4 10.4 0 0 0 4.3-.9" />
        </>
      ) : (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get('registered') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
      router.push('/panel');
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        if (error.status === null) {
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
      } else {
        setFormError(t('errors.generic'));
      }
    } finally {
      setSubmitting(false);
    }
  }

  const attemptsRemaining = Math.max(0, MAX_FAILED_ATTEMPTS - lockout.attempts);
  const disabled = submitting || isLocked;

  return (
    <form onSubmit={handleSubmit} noValidate>
      {justRegistered && !formError && !isLocked && (
        <div role="status" className="alert alert-success py-2">
          {t('auth.registeredNotice')}
        </div>
      )}

      {isLocked && (
        <div role="alert" className="alert alert-warning py-2">
          {t('auth.lockedOut', { time: formatRemainingTime(remainingMs) })}
        </div>
      )}

      {!isLocked && formError && (
        <div role="alert" className="alert alert-danger py-2">
          <div>{formError}</div>
          {lockout.attempts > 0 && attemptsRemaining > 0 && (
            <div className="small mt-1">
              {t('auth.attemptsRemaining', { count: attemptsRemaining })}
            </div>
          )}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="login-email" className="form-label">
          {t('auth.emailLabel')}
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder={t('auth.emailPlaceholder')}
          className={`form-control${fieldErrors.email ? ' is-invalid' : ''}`}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            if (formError) setFormError(null);
          }}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
          disabled={disabled}
        />
        {fieldErrors.email && (
          <div id="login-email-error" className="invalid-feedback">
            {fieldErrors.email}
          </div>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="login-password" className="form-label">
          {t('auth.passwordLabel')}
        </label>
        <div className="input-group">
          <input
            id="login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            className={`form-control${fieldErrors.password ? ' is-invalid' : ''}`}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password)
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              if (formError) setFormError(null);
            }}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
            disabled={disabled}
          />
          <button
            type="button"
            className="btn btn-outline-secondary d-inline-flex align-items-center"
            style={{ borderColor: 'var(--bs-border-color)' }}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
            aria-pressed={showPassword}
            disabled={disabled}
          >
            <EyeIcon visible={showPassword} />
          </button>
        </div>
        {fieldErrors.password && (
          <div id="login-password-error" className="invalid-feedback d-block">
            {fieldErrors.password}
          </div>
        )}
      </div>

      <button type="submit" className="btn btn-primary w-100 py-2 mb-3" disabled={disabled}>
        {submitting ? t('auth.loginSubmitting') : t('auth.login')}
      </button>

      <p className="small text-secondary mb-0">
        {t('auth.lockoutHint', { max: MAX_FAILED_ATTEMPTS })}
      </p>
    </form>
  );
}
