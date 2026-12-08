'use client';

import { t } from '@/i18n';
import PasswordField from './components/PasswordField';
import TextField from './components/TextField';
import { useLoginForm } from './hooks/useLoginForm';
import { formatRemainingTime, MAX_FAILED_ATTEMPTS } from './lockout';

export default function LoginForm() {
  const {
    email,
    password,
    fieldErrors,
    formError,
    submitting,
    justRegistered,
    sessionExpired,
    isLocked,
    remainingMs,
    attempts,
    attemptsRemaining,
    updateEmail,
    updatePassword,
    handleSubmit,
  } = useLoginForm();

  const disabled = submitting || isLocked;

  return (
    <form onSubmit={handleSubmit} noValidate>
      {justRegistered && !formError && !isLocked && (
        <div role="status" className="alert alert-success py-2">
          {t('auth.registeredNotice')}
        </div>
      )}

      {sessionExpired && !justRegistered && !formError && !isLocked && (
        <div role="alert" className="alert alert-warning py-2">
          {t('errors.unauthorized')}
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
          {attempts > 0 && attemptsRemaining > 0 && (
            <div className="small mt-1">
              {t('auth.attemptsRemaining', { count: attemptsRemaining })}
            </div>
          )}
        </div>
      )}

      <TextField
        id="login-email"
        name="email"
        type="email"
        label={t('auth.emailLabel')}
        placeholder={t('auth.emailPlaceholder')}
        autoComplete="email"
        required
        value={email}
        error={fieldErrors.email}
        disabled={disabled}
        onChange={updateEmail}
      />

      <PasswordField
        id="login-password"
        name="password"
        label={t('auth.passwordLabel')}
        value={password}
        error={fieldErrors.password}
        disabled={disabled}
        onChange={updatePassword}
      />

      <button type="submit" className="btn btn-primary w-100 py-2 mb-3" disabled={disabled}>
        {submitting ? t('auth.loginSubmitting') : t('auth.login')}
      </button>

      <p className="small text-secondary mb-0">
        {t('auth.lockoutHint', { max: MAX_FAILED_ATTEMPTS })}
      </p>
    </form>
  );
}
