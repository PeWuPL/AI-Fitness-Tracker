'use client';

import { type FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { t } from '@/i18n';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import type { RegisterRequest } from '@/types';
import {
  type RegisterField,
  type RegisterFieldErrors,
  type RegisterFormValues,
  validateRegistration,
} from '../validation';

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

export function useRegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState<RegisterFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
      // Next.js zachowuje stan opuszczonej strony, więc hasła trzeba wyczyścić.
      setValues(INITIAL_VALUES);
      setFieldErrors({});
      router.push('/login?registered=1');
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

  return { values, fieldErrors, formError, submitting, updateField, handleSubmit };
}
