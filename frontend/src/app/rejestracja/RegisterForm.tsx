'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { t } from '@/i18n';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import type { RegisterRequest } from '@/types';
import {
  hasMinPasswordLength,
  hasUppercaseAndDigit,
  type RegisterField,
  type RegisterFieldErrors,
  type RegisterFormValues,
  validateRegistration,
} from './validation';

const INITIAL_VALUES: RegisterFormValues = {
  firstName: '',
  email: '',
  password: '',
  confirmPassword: '',
  privacyAccepted: false,
};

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

export default function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState<RegisterFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const lengthOk = hasMinPasswordLength(values.password);
  const complexityOk = hasUppercaseAndDigit(values.password);

  function updateField<K extends RegisterField>(field: K, value: RegisterFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (formError) setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const errors = validateRegistration(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const trimmedFirstName = values.firstName.trim();
    const payload: RegisterRequest = {
      email: values.email.trim(),
      password: values.password,
      repeatPassword: values.confirmPassword,
      privacyPolicyAccepted: values.privacyAccepted,
      ...(trimmedFirstName ? { firstName: trimmedFirstName } : {}),
    };

    setSubmitting(true);
    try {
      await api.post('/api/register', payload);
      router.push('/logowanie?registered=1');
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        if (error.status === null) {
          setFormError(t('errors.network'));
        } else if (error.status === 409) {
          setFieldErrors((prev) => ({ ...prev, email: t('auth.validation.emailTaken') }));
        } else {
          const apiFields = error.fieldErrors;
          const mapped: RegisterFieldErrors = {};
          if (apiFields.email) mapped.email = apiFields.email;
          if (apiFields.password) mapped.password = apiFields.password;
          if (apiFields.repeatPassword) mapped.confirmPassword = apiFields.repeatPassword;
          if (apiFields.firstName) mapped.firstName = apiFields.firstName;
          if (apiFields.privacyPolicyAccepted) {
            mapped.privacyAccepted = apiFields.privacyPolicyAccepted;
          }

          if (Object.keys(mapped).length > 0) {
            setFieldErrors(mapped);
          } else {
            setFormError(error.message || t('errors.generic'));
          }
        }
      } else {
        setFormError(t('errors.generic'));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && (
        <div role="alert" className="alert alert-danger py-2">
          {formError}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="register-first-name" className="form-label">
          {t('auth.firstNameLabel')}
        </label>
        <input
          id="register-first-name"
          name="firstName"
          type="text"
          autoComplete="given-name"
          maxLength={100}
          placeholder={t('auth.firstNamePlaceholder')}
          className={`form-control${fieldErrors.firstName ? ' is-invalid' : ''}`}
          value={values.firstName}
          onChange={(e) => updateField('firstName', e.target.value)}
          aria-invalid={Boolean(fieldErrors.firstName)}
          aria-describedby={fieldErrors.firstName ? 'register-first-name-error' : undefined}
          disabled={submitting}
        />
        {fieldErrors.firstName && (
          <div id="register-first-name-error" className="invalid-feedback">
            {fieldErrors.firstName}
          </div>
        )}
      </div>

      <div className="mb-3">
        <label htmlFor="register-email" className="form-label">
          {t('auth.emailLabel')}
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={180}
          placeholder={t('auth.emailPlaceholder')}
          className={`form-control${fieldErrors.email ? ' is-invalid' : ''}`}
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
          disabled={submitting}
        />
        {fieldErrors.email && (
          <div id="register-email-error" className="invalid-feedback">
            {fieldErrors.email}
          </div>
        )}
      </div>

      <div className="mb-3">
        <label htmlFor="register-password" className="form-label">
          {t('auth.passwordLabel')}
        </label>
        <div className="input-group">
          <input
            id="register-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            className={`form-control${fieldErrors.password ? ' is-invalid' : ''}`}
            value={values.password}
            onChange={(e) => updateField('password', e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password
                ? 'register-password-error register-password-hints'
                : 'register-password-hints'
            }
            disabled={submitting}
          />
          <button
            type="button"
            className="btn btn-outline-secondary d-inline-flex align-items-center"
            style={{ borderColor: 'var(--bs-border-color)' }}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
            aria-pressed={showPassword}
            disabled={submitting}
          >
            <EyeIcon visible={showPassword} />
          </button>
        </div>
        {fieldErrors.password && (
          <div id="register-password-error" className="invalid-feedback d-block">
            {fieldErrors.password}
          </div>
        )}
        <ul id="register-password-hints" className="small mt-2 mb-0 list-unstyled">
          <li className={lengthOk ? 'text-success' : 'text-secondary'}>
            {lengthOk ? '✓' : '○'} {t('auth.passwordHintMinLength')}
          </li>
          <li className={complexityOk ? 'text-success' : 'text-secondary'}>
            {complexityOk ? '✓' : '○'} {t('auth.passwordHintComplexity')}
          </li>
        </ul>
      </div>

      <div className="mb-3">
        <label htmlFor="register-confirm-password" className="form-label">
          {t('auth.confirmPasswordLabel')}
        </label>
        <div className="input-group">
          <input
            id="register-confirm-password"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            className={`form-control${fieldErrors.confirmPassword ? ' is-invalid' : ''}`}
            value={values.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            aria-describedby={
              fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined
            }
            disabled={submitting}
          />
          <button
            type="button"
            className="btn btn-outline-secondary d-inline-flex align-items-center"
            style={{ borderColor: 'var(--bs-border-color)' }}
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label={showConfirmPassword ? t('auth.hidePassword') : t('auth.showPassword')}
            aria-pressed={showConfirmPassword}
            disabled={submitting}
          >
            <EyeIcon visible={showConfirmPassword} />
          </button>
        </div>
        {fieldErrors.confirmPassword && (
          <div id="register-confirm-password-error" className="invalid-feedback d-block">
            {fieldErrors.confirmPassword}
          </div>
        )}
      </div>

      <div className="form-check mb-4">
        <input
          id="register-privacy"
          name="privacyAccepted"
          type="checkbox"
          className={`form-check-input${fieldErrors.privacyAccepted ? ' is-invalid' : ''}`}
          checked={values.privacyAccepted}
          onChange={(e) => updateField('privacyAccepted', e.target.checked)}
          aria-invalid={Boolean(fieldErrors.privacyAccepted)}
          aria-describedby={fieldErrors.privacyAccepted ? 'register-privacy-error' : undefined}
          disabled={submitting}
        />
        <label htmlFor="register-privacy" className="form-check-label">
          {t('auth.privacyAcceptPrefix')}{' '}
          <Link href="/polityka-prywatnosci" className="link-primary">
            {t('auth.privacyPolicyAccusative')}
          </Link>
        </label>
        {fieldErrors.privacyAccepted && (
          <div id="register-privacy-error" className="invalid-feedback">
            {fieldErrors.privacyAccepted}
          </div>
        )}
      </div>

      <button type="submit" className="btn btn-primary w-100 py-2 mb-3" disabled={submitting}>
        {submitting ? t('auth.registerSubmitting') : t('auth.register')}
      </button>
    </form>
  );
}
