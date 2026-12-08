'use client';

import { type FormEvent, useState } from 'react';
import { t } from '@/i18n';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import type { Activity } from '@/types';
import {
  type ActivityFormErrors,
  type ActivityFormField,
  type ActivityFormValues,
  getCurrentLocalDateTime,
  validateActivityForm,
} from '../validation';

function createInitialValues(exerciseTypeId = ''): ActivityFormValues {
  return {
    exerciseTypeId,
    date: getCurrentLocalDateTime(),
    title: '',
    steps: '',
    caloriesBurned: '',
    distanceKm: '',
    durationMinutes: '',
    pace: '',
    heartRate: '',
    vo2Max: '',
  };
}

const API_FIELD_MAP: Record<string, ActivityFormField> = {
  exerciseType: 'exerciseTypeId',
  date: 'date',
  title: 'title',
  steps: 'steps',
  caloriesBurned: 'caloriesBurned',
  distanceKm: 'distanceKm',
  durationSeconds: 'durationMinutes',
  paceSecondsPerKm: 'pace',
  heartRate: 'heartRate',
  vo2Max: 'vo2Max',
  '': 'measures',
};

export function useActivityForm(defaultExerciseTypeId: string) {
  const [values, setValues] = useState<ActivityFormValues>(() => createInitialValues());
  const [fieldErrors, setFieldErrors] = useState<ActivityFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [savedActivity, setSavedActivity] = useState<Activity | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const effectiveExerciseTypeId = values.exerciseTypeId || defaultExerciseTypeId;

  function updateField<K extends keyof ActivityFormValues>(field: K, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field] && !prev.measures) return prev;
      const next = { ...prev };
      delete next[field];
      delete next.measures;
      return next;
    });
    if (formError) setFormError(null);
    if (savedActivity) setSavedActivity(null);
  }

  function reset() {
    setValues(createInitialValues(defaultExerciseTypeId));
    setFieldErrors({});
    setFormError(null);
    setSavedActivity(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSavedActivity(null);

    const currentValues: ActivityFormValues = {
      ...values,
      exerciseTypeId: effectiveExerciseTypeId,
    };

    const result = validateActivityForm(currentValues);
    if (!result.ok) {
      setFieldErrors(result.errors);
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post<Activity>('/api/activities', result.payload);
      setSavedActivity(data);
      setFieldErrors({});
      setValues(createInitialValues(effectiveExerciseTypeId));
    } catch (error: unknown) {
      if (!(error instanceof ApiError)) {
        setFormError(t('errors.generic'));
      } else if (error.status === null) {
        setFormError(t('errors.network'));
      } else {
        const mapped: ActivityFormErrors = {};
        for (const [path, message] of Object.entries(error.fieldErrors)) {
          const target = API_FIELD_MAP[path];
          if (target) mapped[target] = message;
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

  return {
    values: { ...values, exerciseTypeId: effectiveExerciseTypeId },
    fieldErrors,
    formError,
    savedActivity,
    submitting,
    updateField,
    reset,
    handleSubmit,
  };
}
