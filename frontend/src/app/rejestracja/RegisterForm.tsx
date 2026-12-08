'use client';

import { type FormEvent, type ReactNode, useState } from 'react';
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

const API_FIELD_MAP: Record<string, RegisterField> = {
  email: 'email',
  password: 'password',
  repeatPassword: 'confirmPassword',
  firstName: 'firstName',
  privacyPolicyAccepted: 'privacyAccepted',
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

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  error?: string;
  hintId?: string;
  disabled: boolean;
  onChange: (value: string) => void;
  children?: ReactNode;
};

function PasswordField({
  id,
  name,
  label,
  value,
  error,
  hintId,
  disabled,
  onChange,
  children,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;
  const describedBy =
    [error ? errorId : null, hintId ?? null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <div className="input-group">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete="new-password"
          required
          className={`form-control${error ? ' is-invalid' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          disabled={disabled}
        />
        <button
          type="button"
          className="btn btn-outline-secondary d-inline-flex align-items-center"
          style={{ borderColor: 'var(--bs-border-color)' }}
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
          aria-pressed={visible}
          disabled={disabled}
        >
          <EyeIcon visible={visible} />
        </button>
      </div>
      {error && (
        <div id={errorId} className="invalid-feedback d-block">
          {error}
        </div>
      )}
      {children}
    </div>
  );
}

export default function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState<RegisterFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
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
      if (!(error instanceof ApiError)) {
        setFormError(t('errors.generic'));
      } else if (error.status === null) {
        setFormError(t('errors.network'));
      } else if (error.status === 409) {
        setFieldErrors((prev) => ({ ...prev, email: t('auth.validation.emailTaken') }));
      } else {
        const mapped: RegisterFieldErrors = {};
        for (const [path, message] of Object.entries(error.fieldErrors)) {
          const field = API_FIELD_MAP[path];
          if (field) mapped[field] = message;
        }
        if (Object.keys(mapped).length > 0) {
          setFieldErrors(mapped);
        } else {
          setFormError(error.message || t('errors.generic'));
        }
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

      <PasswordField
        id="register-password"
        name="password"
        label={t('auth.passwordLabel')}
        value={values.password}
        error={fieldErrors.password}
        hintId="register-password-hints"
        disabled={submitting}
        onChange={(v) => updateField('password', v)}
      >
        <ul id="register-password-hints" className="small mt-2 mb-0 list-unstyled">
          <li className={lengthOk ? 'text-success' : 'text-secondary'}>
            {lengthOk ? '✓' : '○'} {t('auth.passwordHintMinLength')}
          </li>
          <li className={complexityOk ? 'text-success' : 'text-secondary'}>
            {complexityOk ? '✓' : '○'} {t('auth.passwordHintComplexity')}
          </li>
        </ul>
      </PasswordField>

      <PasswordField
        id="register-confirm-password"
        name="confirmPassword"
        label={t('auth.confirmPasswordLabel')}
        value={values.confirmPassword}
        error={fieldErrors.confirmPassword}
        disabled={submitting}
        onChange={(v) => updateField('confirmPassword', v)}
      />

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
