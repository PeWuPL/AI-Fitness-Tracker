'use client';

import { useState } from 'react';
import Link from 'next/link';
import { t } from '@/i18n';
import { formatNumber } from '@/lib/format';
import ExerciseTypeField from './components/ExerciseTypeField';
import MeasureInput from './components/MeasureInput';
import StopwatchCard from './components/StopwatchCard';
import { useActivityForm } from './hooks/useActivityForm';
import { useExerciseTypes } from './hooks/useExerciseTypes';
import { useStopwatch } from './hooks/useStopwatch';
import { computeCaloriesPer1000Steps } from './validation';

export default function ActivityForm() {
  const {
    exerciseTypes,
    loading: loadingTypes,
    error: typesError,
    reload: reloadTypes,
  } = useExerciseTypes();
  const defaultTypeId = exerciseTypes[0] ? String(exerciseTypes[0].id) : '';
  const {
    values,
    fieldErrors,
    formError,
    savedActivity,
    submitting,
    updateField,
    reset,
    handleSubmit,
  } = useActivityForm(defaultTypeId);
  const stopwatch = useStopwatch();
  const [moreMeasuresOpen, setMoreMeasuresOpen] = useState(false);
  const [prevFieldErrors, setPrevFieldErrors] = useState(fieldErrors);

  const hasMoreMeasuresError = Boolean(
    fieldErrors.distanceKm ||
    fieldErrors.durationMinutes ||
    fieldErrors.pace ||
    fieldErrors.heartRate ||
    fieldErrors.vo2Max,
  );

  if (fieldErrors !== prevFieldErrors) {
    setPrevFieldErrors(fieldErrors);
    if (hasMoreMeasuresError) {
      setMoreMeasuresOpen(true);
    }
  }

  function applyStopwatchToForm() {
    if (stopwatch.elapsedSeconds <= 0) return;
    const minutes = Math.max(0.1, Math.round((stopwatch.elapsedSeconds / 60) * 10) / 10);
    stopwatch.stop();
    updateField('durationMinutes', String(minutes).replace('.', ','));
    setMoreMeasuresOpen(true);
  }

  const kcalPer1000 = computeCaloriesPer1000Steps(values.steps, values.caloriesBurned);
  const canSubmit = !submitting && !loadingTypes && exerciseTypes.length > 0;

  return (
    <div className="d-grid gap-3">
      <StopwatchCard
        elapsedSeconds={stopwatch.elapsedSeconds}
        running={stopwatch.running}
        onToggle={stopwatch.toggle}
        onReset={stopwatch.reset}
        onApplyTime={applyStopwatchToForm}
      />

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
          <ExerciseTypeField
            exerciseTypes={exerciseTypes}
            loading={loadingTypes}
            loadError={typesError}
            value={values.exerciseTypeId}
            error={fieldErrors.exerciseTypeId}
            disabled={submitting}
            onChange={(v) => updateField('exerciseTypeId', v)}
            onRetry={reloadTypes}
          />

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

          <div className="row g-3 mb-2">
            <MeasureInput
              id="activity-steps"
              name="steps"
              label={t('record.stepsLabel')}
              placeholder={t('record.stepsPlaceholder')}
              hint={t('record.stepsHint')}
              inputMode="numeric"
              value={values.steps}
              error={fieldErrors.steps}
              disabled={submitting}
              onChange={(v) => updateField('steps', v)}
            />
            <MeasureInput
              id="activity-calories"
              name="caloriesBurned"
              label={t('record.caloriesLabel')}
              placeholder={t('record.caloriesPlaceholder')}
              hint={t('record.caloriesHint')}
              inputMode="decimal"
              value={values.caloriesBurned}
              error={fieldErrors.caloriesBurned}
              disabled={submitting}
              onChange={(v) => updateField('caloriesBurned', v)}
            />
          </div>

          {kcalPer1000 !== null && (
            <p className="small text-success mb-3">
              {t('record.caloriesPer1000Steps', { value: formatNumber(kcalPer1000, 1) })}
            </p>
          )}

          <details
            className="mb-3"
            open={moreMeasuresOpen}
            onToggle={(e) => setMoreMeasuresOpen(e.currentTarget.open)}
          >
            <summary className="text-primary small fw-semibold py-2" style={{ cursor: 'pointer' }}>
              {t('record.moreMeasuresTitle')}
            </summary>
            <div className="row g-3 pt-2">
              <MeasureInput
                id="activity-distance"
                name="distanceKm"
                label={t('record.distanceLabel')}
                placeholder={t('record.distancePlaceholder')}
                hint={t('record.distanceHint')}
                inputMode="decimal"
                value={values.distanceKm}
                error={fieldErrors.distanceKm}
                disabled={submitting}
                onChange={(v) => updateField('distanceKm', v)}
              />
              <MeasureInput
                id="activity-duration"
                name="durationMinutes"
                label={t('record.durationLabel')}
                placeholder={t('record.durationPlaceholder')}
                hint={t('record.durationHint')}
                inputMode="decimal"
                value={values.durationMinutes}
                error={fieldErrors.durationMinutes}
                disabled={submitting}
                onChange={(v) => updateField('durationMinutes', v)}
              />
              <MeasureInput
                id="activity-pace"
                name="pace"
                label={t('record.paceLabel')}
                placeholder={t('record.pacePlaceholder')}
                hint={t('record.paceHint')}
                value={values.pace}
                error={fieldErrors.pace}
                disabled={submitting}
                onChange={(v) => updateField('pace', v)}
              />
              <MeasureInput
                id="activity-heart-rate"
                name="heartRate"
                label={t('record.heartRateLabel')}
                placeholder={t('record.heartRatePlaceholder')}
                hint={t('record.heartRateHint')}
                inputMode="numeric"
                value={values.heartRate}
                error={fieldErrors.heartRate}
                disabled={submitting}
                onChange={(v) => updateField('heartRate', v)}
              />
              <MeasureInput
                id="activity-vo2max"
                name="vo2Max"
                label={t('record.vo2MaxLabel')}
                placeholder={t('record.vo2MaxPlaceholder')}
                hint={t('record.vo2MaxHint')}
                inputMode="decimal"
                value={values.vo2Max}
                error={fieldErrors.vo2Max}
                disabled={submitting}
                onChange={(v) => updateField('vo2Max', v)}
              />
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
              onClick={reset}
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
