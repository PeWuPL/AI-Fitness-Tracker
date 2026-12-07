'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { t } from '@/i18n';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { getCollection } from '@/lib/api/hydra';
import { formatNumber, formatStopwatch } from '@/lib/format';
import type { Activity, ExerciseType } from '@/types';
import {
  type ActivityFormErrors,
  type ActivityFormField,
  type ActivityFormValues,
  computeCaloriesPer1000Steps,
  getCurrentLocalDateTime,
  validateActivityForm,
} from './validation';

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

export default function ActivityForm() {
  const [exerciseTypes, setExerciseTypes] = useState<ExerciseType[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [typesError, setTypesError] = useState<string | null>(null);

  const [values, setValues] = useState<ActivityFormValues>(() => createInitialValues());
  const [fieldErrors, setFieldErrors] = useState<ActivityFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [savedActivity, setSavedActivity] = useState<Activity | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Kosmetyczny stoper (bez GPS — zgodnie z SRS/DESIGN.md).
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [stopwatchRunning, setStopwatchRunning] = useState(false);

  const loadExerciseTypes = useCallback(async () => {
    setLoadingTypes(true);
    setTypesError(null);
    try {
      const collection = await getCollection<ExerciseType>('/api/exercise_types');
      const items = collection.member ?? [];
      setExerciseTypes(items);
      if (items.length > 0) {
        setValues((prev) =>
          prev.exerciseTypeId ? prev : { ...prev, exerciseTypeId: String(items[0].id) },
        );
      }
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status === null) {
        setTypesError(t('errors.network'));
      } else {
        setTypesError(t('record.exerciseTypesError'));
      }
    } finally {
      setLoadingTypes(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCollection<ExerciseType>('/api/exercise_types')
      .then((collection) => {
        if (!active) return;
        const items = collection.member ?? [];
        setExerciseTypes(items);
        if (items.length > 0) {
          setValues((prev) =>
            prev.exerciseTypeId ? prev : { ...prev, exerciseTypeId: String(items[0].id) },
          );
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === null) {
          setTypesError(t('errors.network'));
        } else {
          setTypesError(t('record.exerciseTypesError'));
        }
      })
      .finally(() => {
        if (active) setLoadingTypes(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!stopwatchRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [stopwatchRunning]);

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

  function applyStopwatchToForm() {
    if (elapsedSeconds <= 0) return;
    const minutes = Math.max(0.1, Math.round((elapsedSeconds / 60) * 10) / 10);
    setStopwatchRunning(false);
    updateField('durationMinutes', String(minutes).replace('.', ','));
  }

  function handleReset() {
    setValues(createInitialValues(exerciseTypes[0] ? String(exerciseTypes[0].id) : ''));
    setFieldErrors({});
    setFormError(null);
    setSavedActivity(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSavedActivity(null);

    const result = validateActivityForm(values);
    if (!result.ok) {
      setFieldErrors(result.errors);
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post<Activity>('/api/activities', result.payload);
      setSavedActivity(data);
      setFieldErrors({});
      setValues(createInitialValues(values.exerciseTypeId));
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        if (error.status === null) {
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
      } else {
        setFormError(t('errors.generic'));
      }
    } finally {
      setSubmitting(false);
    }
  }

  const kcalPer1000 = computeCaloriesPer1000Steps(values.steps, values.caloriesBurned);
  const canSubmit = !submitting && !loadingTypes && exerciseTypes.length > 0;

  return (
    <div className="d-grid gap-3">
      {/* Kosmetyczny stoper (bez GPS) */}
      <section className="card card-body border-primary" aria-label={t('record.stopwatchTitle')}>
        <div className="text-center mb-3">
          <div className="small text-secondary text-uppercase">{t('record.stopwatchTitle')}</div>
          <div className="display-6 fw-bold font-monospace mt-1">
            {formatStopwatch(elapsedSeconds)}
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className={`btn flex-fill ${stopwatchRunning ? 'btn-outline-danger' : 'btn-primary'}`}
            onClick={() => setStopwatchRunning((prev) => !prev)}
          >
            {stopwatchRunning ? t('record.stopwatchPause') : t('record.stopwatchStart')}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => {
              setStopwatchRunning(false);
              setElapsedSeconds(0);
            }}
            disabled={elapsedSeconds === 0 && !stopwatchRunning}
          >
            {t('record.stopwatchReset')}
          </button>
          {elapsedSeconds > 0 && (
            <button
              type="button"
              className="btn btn-outline-primary w-100"
              onClick={applyStopwatchToForm}
            >
              {t('record.stopwatchUseTime')}
            </button>
          )}
        </div>
        <p className="small text-secondary text-center mt-2 mb-0">{t('record.stopwatchNote')}</p>
      </section>

      {/* Formularz dodawania aktywności */}
      <section className="card card-body">
        <h2 className="h5 mb-3">{t('record.formTitle')}</h2>

        {savedActivity && (
          <div
            role="status"
            className="alert alert-success d-flex flex-wrap align-items-center justify-content-between gap-2 py-2"
          >
            <span>{t('record.savedNotice')}</span>
            <Link href="/panel" className="alert-link">
              {t('record.goToHistory')}
            </Link>
          </div>
        )}

        {formError && (
          <div role="alert" className="alert alert-danger py-2">
            {formError}
          </div>
        )}

        {fieldErrors.measures && (
          <div role="alert" className="alert alert-danger py-2">
            {fieldErrors.measures}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="activity-exercise-type" className="form-label">
              {t('record.exerciseTypeLabel')}
            </label>
            {loadingTypes ? (
              <div className="form-control text-secondary">{t('record.exerciseTypesLoading')}</div>
            ) : typesError ? (
              <div className="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-2 py-2 mb-0">
                <span>{typesError}</span>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-warning"
                  onClick={loadExerciseTypes}
                >
                  {t('record.retry')}
                </button>
              </div>
            ) : exerciseTypes.length === 0 ? (
              <div className="alert alert-secondary py-2 mb-0">
                {t('record.exerciseTypesEmpty')}
              </div>
            ) : (
              <>
                <select
                  id="activity-exercise-type"
                  name="exerciseTypeId"
                  className={`form-select${fieldErrors.exerciseTypeId ? ' is-invalid' : ''}`}
                  value={values.exerciseTypeId}
                  onChange={(e) => updateField('exerciseTypeId', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.exerciseTypeId)}
                  aria-describedby={
                    fieldErrors.exerciseTypeId ? 'activity-exercise-type-error' : undefined
                  }
                  disabled={submitting}
                >
                  <option value="">{t('record.exerciseTypePlaceholder')}</option>
                  {exerciseTypes.map((type) => (
                    <option key={type.id} value={String(type.id)}>
                      {type.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.exerciseTypeId && (
                  <div id="activity-exercise-type-error" className="invalid-feedback">
                    {fieldErrors.exerciseTypeId}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="activity-date" className="form-label">
              {t('record.dateLabel')}
            </label>
            <input
              id="activity-date"
              name="date"
              type="datetime-local"
              required
              className={`form-control${fieldErrors.date ? ' is-invalid' : ''}`}
              value={values.date}
              onChange={(e) => updateField('date', e.target.value)}
              aria-invalid={Boolean(fieldErrors.date)}
              aria-describedby={fieldErrors.date ? 'activity-date-error' : undefined}
              disabled={submitting}
            />
            {fieldErrors.date && (
              <div id="activity-date-error" className="invalid-feedback">
                {fieldErrors.date}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="activity-title" className="form-label">
              {t('record.titleLabel')}
            </label>
            <input
              id="activity-title"
              name="title"
              type="text"
              maxLength={100}
              placeholder={t('record.titlePlaceholder')}
              className={`form-control${fieldErrors.title ? ' is-invalid' : ''}`}
              value={values.title}
              onChange={(e) => updateField('title', e.target.value)}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? 'activity-title-error' : undefined}
              disabled={submitting}
            />
            {fieldErrors.title && (
              <div id="activity-title-error" className="invalid-feedback">
                {fieldErrors.title}
              </div>
            )}
          </div>

          {/* Główne pola miar: kroki i spalone kalorie */}
          <div className="row g-3 mb-2">
            <div className="col-12 col-sm-6">
              <label htmlFor="activity-steps" className="form-label">
                {t('record.stepsLabel')}
              </label>
              <input
                id="activity-steps"
                name="steps"
                type="text"
                inputMode="numeric"
                placeholder={t('record.stepsPlaceholder')}
                className={`form-control${fieldErrors.steps ? ' is-invalid' : ''}`}
                value={values.steps}
                onChange={(e) => updateField('steps', e.target.value)}
                aria-invalid={Boolean(fieldErrors.steps)}
                aria-describedby={
                  fieldErrors.steps ? 'activity-steps-error' : 'activity-steps-hint'
                }
                disabled={submitting}
              />
              {fieldErrors.steps ? (
                <div id="activity-steps-error" className="invalid-feedback">
                  {fieldErrors.steps}
                </div>
              ) : (
                <div id="activity-steps-hint" className="form-text">
                  {t('record.stepsHint')}
                </div>
              )}
            </div>

            <div className="col-12 col-sm-6">
              <label htmlFor="activity-calories" className="form-label">
                {t('record.caloriesLabel')}
              </label>
              <input
                id="activity-calories"
                name="caloriesBurned"
                type="text"
                inputMode="decimal"
                placeholder={t('record.caloriesPlaceholder')}
                className={`form-control${fieldErrors.caloriesBurned ? ' is-invalid' : ''}`}
                value={values.caloriesBurned}
                onChange={(e) => updateField('caloriesBurned', e.target.value)}
                aria-invalid={Boolean(fieldErrors.caloriesBurned)}
                aria-describedby={
                  fieldErrors.caloriesBurned ? 'activity-calories-error' : 'activity-calories-hint'
                }
                disabled={submitting}
              />
              {fieldErrors.caloriesBurned ? (
                <div id="activity-calories-error" className="invalid-feedback">
                  {fieldErrors.caloriesBurned}
                </div>
              ) : (
                <div id="activity-calories-hint" className="form-text">
                  {t('record.caloriesHint')}
                </div>
              )}
            </div>
          </div>

          {kcalPer1000 !== null && (
            <p className="small text-success mb-3">
              {t('record.caloriesPer1000Steps', { value: formatNumber(kcalPer1000, 1) })}
            </p>
          )}

          {/* Dodatkowe miary (opcjonalne) */}
          <details className="mb-3" open={Boolean(values.durationMinutes)}>
            <summary className="text-primary small fw-semibold py-2" style={{ cursor: 'pointer' }}>
              {t('record.moreMeasuresTitle')}
            </summary>
            <div className="row g-3 pt-2">
              <div className="col-12 col-sm-6">
                <label htmlFor="activity-distance" className="form-label">
                  {t('record.distanceLabel')}
                </label>
                <input
                  id="activity-distance"
                  name="distanceKm"
                  type="text"
                  inputMode="decimal"
                  placeholder={t('record.distancePlaceholder')}
                  className={`form-control${fieldErrors.distanceKm ? ' is-invalid' : ''}`}
                  value={values.distanceKm}
                  onChange={(e) => updateField('distanceKm', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.distanceKm)}
                  aria-describedby={
                    fieldErrors.distanceKm ? 'activity-distance-error' : 'activity-distance-hint'
                  }
                  disabled={submitting}
                />
                {fieldErrors.distanceKm ? (
                  <div id="activity-distance-error" className="invalid-feedback">
                    {fieldErrors.distanceKm}
                  </div>
                ) : (
                  <div id="activity-distance-hint" className="form-text">
                    {t('record.distanceHint')}
                  </div>
                )}
              </div>

              <div className="col-12 col-sm-6">
                <label htmlFor="activity-duration" className="form-label">
                  {t('record.durationLabel')}
                </label>
                <input
                  id="activity-duration"
                  name="durationMinutes"
                  type="text"
                  inputMode="decimal"
                  placeholder={t('record.durationPlaceholder')}
                  className={`form-control${fieldErrors.durationMinutes ? ' is-invalid' : ''}`}
                  value={values.durationMinutes}
                  onChange={(e) => updateField('durationMinutes', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.durationMinutes)}
                  aria-describedby={
                    fieldErrors.durationMinutes
                      ? 'activity-duration-error'
                      : 'activity-duration-hint'
                  }
                  disabled={submitting}
                />
                {fieldErrors.durationMinutes ? (
                  <div id="activity-duration-error" className="invalid-feedback">
                    {fieldErrors.durationMinutes}
                  </div>
                ) : (
                  <div id="activity-duration-hint" className="form-text">
                    {t('record.durationHint')}
                  </div>
                )}
              </div>

              <div className="col-12 col-sm-6">
                <label htmlFor="activity-pace" className="form-label">
                  {t('record.paceLabel')}
                </label>
                <input
                  id="activity-pace"
                  name="pace"
                  type="text"
                  placeholder={t('record.pacePlaceholder')}
                  className={`form-control${fieldErrors.pace ? ' is-invalid' : ''}`}
                  value={values.pace}
                  onChange={(e) => updateField('pace', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.pace)}
                  aria-describedby={fieldErrors.pace ? 'activity-pace-error' : 'activity-pace-hint'}
                  disabled={submitting}
                />
                {fieldErrors.pace ? (
                  <div id="activity-pace-error" className="invalid-feedback">
                    {fieldErrors.pace}
                  </div>
                ) : (
                  <div id="activity-pace-hint" className="form-text">
                    {t('record.paceHint')}
                  </div>
                )}
              </div>

              <div className="col-12 col-sm-6">
                <label htmlFor="activity-heart-rate" className="form-label">
                  {t('record.heartRateLabel')}
                </label>
                <input
                  id="activity-heart-rate"
                  name="heartRate"
                  type="text"
                  inputMode="numeric"
                  placeholder={t('record.heartRatePlaceholder')}
                  className={`form-control${fieldErrors.heartRate ? ' is-invalid' : ''}`}
                  value={values.heartRate}
                  onChange={(e) => updateField('heartRate', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.heartRate)}
                  aria-describedby={
                    fieldErrors.heartRate ? 'activity-heart-rate-error' : 'activity-heart-rate-hint'
                  }
                  disabled={submitting}
                />
                {fieldErrors.heartRate ? (
                  <div id="activity-heart-rate-error" className="invalid-feedback">
                    {fieldErrors.heartRate}
                  </div>
                ) : (
                  <div id="activity-heart-rate-hint" className="form-text">
                    {t('record.heartRateHint')}
                  </div>
                )}
              </div>

              <div className="col-12 col-sm-6">
                <label htmlFor="activity-vo2max" className="form-label">
                  {t('record.vo2MaxLabel')}
                </label>
                <input
                  id="activity-vo2max"
                  name="vo2Max"
                  type="text"
                  inputMode="decimal"
                  placeholder={t('record.vo2MaxPlaceholder')}
                  className={`form-control${fieldErrors.vo2Max ? ' is-invalid' : ''}`}
                  value={values.vo2Max}
                  onChange={(e) => updateField('vo2Max', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.vo2Max)}
                  aria-describedby={
                    fieldErrors.vo2Max ? 'activity-vo2max-error' : 'activity-vo2max-hint'
                  }
                  disabled={submitting}
                />
                {fieldErrors.vo2Max ? (
                  <div id="activity-vo2max-error" className="invalid-feedback">
                    {fieldErrors.vo2Max}
                  </div>
                ) : (
                  <div id="activity-vo2max-hint" className="form-text">
                    {t('record.vo2MaxHint')}
                  </div>
                )}
              </div>
            </div>
          </details>

          <p className="small text-secondary mb-3">{t('record.measuresNote')}</p>

          <div className="d-grid gap-2">
            <button type="submit" className="btn btn-primary py-2" disabled={!canSubmit}>
              {submitting ? t('record.submitting') : t('record.submit')}
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary py-2"
              onClick={handleReset}
              disabled={submitting}
            >
              {t('record.resetForm')}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
