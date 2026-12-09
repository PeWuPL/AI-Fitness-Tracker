'use client';

import { useState, type FormEvent } from 'react';
import { useToast } from '@/components/ToastProvider';
import { t } from '@/i18n';
import { ApiError } from '@/lib/api/errors';
import {
  EXERCISE_CHART_TYPES,
  type ExerciseChartType,
  type ExerciseType,
  type ExerciseTypeInput,
} from '@/types';
import {
  EXERCISE_TYPE_NAME_MAX,
  validateExerciseTypeForm,
  type ExerciseTypeFormErrors,
  type ExerciseTypeFormValues,
} from '../validation';

export type ExerciseTypeFormProps = {
  title: string;
  existingTypes: readonly ExerciseType[];
  initialValues?: ExerciseTypeFormValues;
  editingId?: number;
  onSubmit: (payload: ExerciseTypeInput) => Promise<void>;
  onCancel: () => void;
};

const DEFAULT_VALUES: ExerciseTypeFormValues = {
  name: '',
  chartType: 'line',
};

/**
 * Formularz formy ćwiczenia: nazwa + typ wykresu (SRS: WF-8.1, WF-8.4; DESIGN: MK-0.8, MK-6.3).
 * Bez pola „jednostka” zgodnie z decyzją zespołu R-3.
 */
export default function ExerciseTypeForm({
  title,
  existingTypes,
  initialValues = DEFAULT_VALUES,
  editingId,
  onSubmit,
  onCancel,
}: ExerciseTypeFormProps) {
  const toast = useToast();
  const [values, setValues] = useState<ExerciseTypeFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<ExerciseTypeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const { errors, payload } = validateExerciseTypeForm(values, existingTypes, editingId);
    if (!payload) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await onSubmit(payload);
    } catch (err: unknown) {
      if (!(err instanceof ApiError)) {
        const msg = t('errors.generic');
        setFormError(msg);
        toast.error(msg);
      } else if (err.status === null) {
        const msg = t('errors.network');
        setFormError(msg);
        toast.error(msg);
      } else if (err.status === 422 && err.violations.length > 0) {
        const apiFieldErrors = err.fieldErrors;
        setFieldErrors({
          name: apiFieldErrors.name,
          chartType: apiFieldErrors.chartType,
        });
        if (!apiFieldErrors.name && !apiFieldErrors.chartType) {
          setFormError(err.message);
        }
      } else {
        const msg = err.message || t('errors.generic');
        setFormError(msg);
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card card-body mb-3" aria-label={title}>
      <h2 className="h6 fw-bold mb-3">{title}</h2>

      {formError && (
        <div role="alert" className="alert alert-danger py-2 mb-3">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label htmlFor="exercise-type-name" className="form-label">
            {t('exerciseTypes.nameLabel')}
          </label>
          <input
            id="exercise-type-name"
            name="name"
            type="text"
            required
            maxLength={EXERCISE_TYPE_NAME_MAX}
            placeholder={t('exerciseTypes.namePlaceholder')}
            className={`form-control${fieldErrors.name ? ' is-invalid' : ''}`}
            value={values.name}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, name: e.target.value }));
              if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
              if (formError) setFormError(null);
            }}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={
              fieldErrors.name ? 'exercise-type-name-error' : 'exercise-type-name-hint'
            }
            disabled={submitting}
          />
          <div id="exercise-type-name-hint" className="form-text">
            {t('exerciseTypes.nameHint')}
          </div>
          {fieldErrors.name && (
            <div id="exercise-type-name-error" className="invalid-feedback">
              {fieldErrors.name}
            </div>
          )}
        </div>

        <div className="mb-3">
          <label htmlFor="exercise-type-chart" className="form-label">
            {t('exerciseTypes.chartTypeLabel')}
          </label>
          <select
            id="exercise-type-chart"
            name="chartType"
            className={`form-select${fieldErrors.chartType ? ' is-invalid' : ''}`}
            value={values.chartType}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, chartType: e.target.value as ExerciseChartType }));
              if (fieldErrors.chartType) {
                setFieldErrors((prev) => ({ ...prev, chartType: undefined }));
              }
              if (formError) setFormError(null);
            }}
            aria-invalid={Boolean(fieldErrors.chartType)}
            aria-describedby={fieldErrors.chartType ? 'exercise-type-chart-error' : undefined}
            disabled={submitting}
          >
            {EXERCISE_CHART_TYPES.map((variant) => (
              <option key={variant} value={variant}>
                {t(`exerciseTypes.chartTypes.${variant}`)}
              </option>
            ))}
          </select>
          {fieldErrors.chartType && (
            <div id="exercise-type-chart-error" className="invalid-feedback">
              {fieldErrors.chartType}
            </div>
          )}
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary flex-fill"
            style={{ minHeight: '2.75rem' }}
            onClick={onCancel}
            disabled={submitting}
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            className="btn btn-primary flex-fill"
            style={{ minHeight: '2.75rem' }}
            disabled={submitting}
          >
            {submitting ? t('exerciseTypes.submitting') : t('common.save')}
          </button>
        </div>
      </form>
    </section>
  );
}
