'use client';

import Link from 'next/link';
import { t } from '@/i18n';
import PasswordField from './components/PasswordField';
import TextField from './components/TextField';
import { useRegisterForm } from './hooks/useRegisterForm';
import { hasMinPasswordLength, hasUppercaseAndDigit } from './validation';

export default function RegisterForm() {
  const { values, fieldErrors, formError, submitting, updateField, handleSubmit } =
    useRegisterForm();

  const lengthOk = hasMinPasswordLength(values.password);
  const complexityOk = hasUppercaseAndDigit(values.password);

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && (
        <div role="alert" className="alert alert-danger py-2">
          {formError}
        </div>
      )}

      <TextField
        id="register-first-name"
        name="firstName"
        label={t('auth.firstNameLabel')}
        placeholder={t('auth.firstNamePlaceholder')}
        autoComplete="given-name"
        maxLength={100}
        value={values.firstName}
        error={fieldErrors.firstName}
        disabled={submitting}
        onChange={(v) => updateField('firstName', v)}
      />

      <TextField
        id="register-email"
        name="email"
        type="email"
        label={t('auth.emailLabel')}
        placeholder={t('auth.emailPlaceholder')}
        autoComplete="email"
        maxLength={180}
        required
        value={values.email}
        error={fieldErrors.email}
        disabled={submitting}
        onChange={(v) => updateField('email', v)}
      />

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
