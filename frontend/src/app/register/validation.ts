import { t } from '@/i18n';

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_EMAIL_LENGTH = 180;
export const MAX_FIRST_NAME_LENGTH = 100;

export type RegisterFormValues = {
  firstName: string;
  email: string;
  password: string;
  confirmPassword: string;
  privacyAccepted: boolean;
};

export type RegisterField = keyof RegisterFormValues;
export type RegisterFieldErrors = Partial<Record<RegisterField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function hasMinPasswordLength(password: string): boolean {
  return password.length >= MIN_PASSWORD_LENGTH;
}

export function hasUppercaseAndDigit(password: string): boolean {
  return /[A-ZĄĆĘŁŃÓŚŹŻ]/.test(password) && /\d/.test(password);
}

/** Walidacja formularza rejestracji (SRS: WF-1.3, WF-1.6, UI-3.1). */
export function validateRegistration(values: RegisterFormValues): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {};

  const trimmedFirstName = values.firstName.trim();
  if (trimmedFirstName.length > MAX_FIRST_NAME_LENGTH) {
    errors.firstName = t('auth.validation.firstNameTooLong');
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = t('auth.validation.emailRequired');
  } else if (trimmedEmail.length > MAX_EMAIL_LENGTH) {
    errors.email = t('auth.validation.emailTooLong');
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = t('auth.validation.emailInvalid');
  }

  if (!values.password) {
    errors.password = t('auth.validation.passwordRequired');
  } else if (!hasMinPasswordLength(values.password)) {
    errors.password = t('auth.validation.passwordTooShort');
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = t('auth.validation.confirmPasswordRequired');
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = t('auth.validation.passwordsMismatch');
  }

  if (!values.privacyAccepted) {
    errors.privacyAccepted = t('auth.validation.privacyRequired');
  }

  return errors;
}
