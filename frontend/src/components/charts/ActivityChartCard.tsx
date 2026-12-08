'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useExerciseTypes } from '@/app/panel/record/hooks/useExerciseTypes';
import { useActivityChart } from '@/hooks/useActivityChart';
import { t } from '@/i18n';
import {
  CHART_MEASURES,
  CHART_PERIODS,
  CHART_TYPES,
  normalizeChartType,
  type ChartDisplayType,
  type ChartMeasure,
  type ChartPeriod,
} from '@/types';
import SingleVariableChart from './SingleVariableChart';

/**
 * Karta wykresu pojedynczej zmiennej na ekranie Home (SRS: WF-4.1, WF-4.3, WF-4.4, UI-5.1).
 * Pobiera formy i dane z GET /api/activity_chart; domyślny typ wykresu pochodzi z wybranej formy.
 */
export default function ActivityChartCard() {
  const {
    exerciseTypes,
    loading: loadingTypes,
    error: typesError,
    reload: reloadTypes,
  } = useExerciseTypes();

  const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null);
  const [measure, setMeasure] = useState<ChartMeasure>('caloriesBurned');
  const [period, setPeriod] = useState<ChartPeriod>('day');
  const [typeOverride, setTypeOverride] = useState<{
    exerciseTypeId: number;
    chartType: ChartDisplayType;
  } | null>(null);

  const activeType =
    exerciseTypes.find((item) => item.id === selectedTypeId) ?? exerciseTypes[0] ?? null;

  // Po zmianie formy wracamy do typu przypisanego do niej w bazie (WF-4.3).
  const activeChartType: ChartDisplayType =
    activeType && typeOverride?.exerciseTypeId === activeType.id
      ? typeOverride.chartType
      : normalizeChartType(activeType?.chartType);

  const {
    points,
    loading: loadingChart,
    error: chartError,
    reload: reloadChart,
  } = useActivityChart(activeType ? { exerciseType: activeType.id, measure, period } : null);

  return (
    <section className="card card-body mb-4" aria-label={t('charts.cardTitle')}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h5 mb-0">{activeType ? activeType.name : t('charts.cardTitle')}</h2>
        {activeType && (
          <div
            className="btn-group btn-group-sm"
            role="group"
            aria-label={t('charts.chartTypeLabel')}
          >
            {CHART_TYPES.map((variant) => (
              <button
                key={variant}
                type="button"
                className={`btn ${
                  activeChartType === variant ? 'btn-primary' : 'btn-outline-secondary'
                }`}
                style={{ minHeight: '2.75rem' }}
                aria-pressed={activeChartType === variant}
                onClick={() =>
                  setTypeOverride({ exerciseTypeId: activeType.id, chartType: variant })
                }
              >
                {t(`charts.chartTypes.${variant}`)}
              </button>
            ))}
          </div>
        )}
      </div>

      {loadingTypes ? (
        <div role="status" aria-live="polite" className="d-flex align-items-center gap-2 py-4">
          <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
          <span className="text-secondary">{t('charts.loading')}</span>
        </div>
      ) : typesError ? (
        <div
          role="alert"
          className="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-2 mb-0"
        >
          <span>{typesError}</span>
          <button
            type="button"
            className="btn btn-sm btn-outline-warning"
            style={{ minHeight: '2.75rem' }}
            onClick={reloadTypes}
          >
            {t('charts.retry')}
          </button>
        </div>
      ) : !activeType ? (
        <div role="status" aria-live="polite" className="text-center py-3">
          <p className="text-secondary mb-3">{t('charts.noTypes')}</p>
          <Link
            href="/panel/record"
            className="btn btn-primary d-inline-flex align-items-center"
            style={{ minHeight: '2.75rem' }}
          >
            {t('charts.addActivity')}
          </Link>
        </div>
      ) : (
        <>
          <div className="row g-2 mb-3">
            <div className="col-12 col-sm-6">
              <label htmlFor="chart-exercise-type" className="form-label small text-secondary mb-1">
                {t('charts.exerciseTypeLabel')}
              </label>
              <select
                id="chart-exercise-type"
                className="form-select"
                value={String(activeType.id)}
                onChange={(e) => setSelectedTypeId(Number(e.target.value))}
              >
                {exerciseTypes.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 col-sm-6">
              <label htmlFor="chart-measure" className="form-label small text-secondary mb-1">
                {t('charts.measureLabel')}
              </label>
              <select
                id="chart-measure"
                className="form-select"
                value={measure}
                onChange={(e) => setMeasure(e.target.value as ChartMeasure)}
              >
                {CHART_MEASURES.map((key) => (
                  <option key={key} value={key}>
                    {t(`charts.measures.${key}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="btn-group w-100 mb-3" role="group" aria-label={t('charts.periodLabel')}>
            {CHART_PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                className={`btn btn-sm ${period === p ? 'btn-primary' : 'btn-outline-secondary'}`}
                style={{ minHeight: '2.75rem' }}
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
              >
                {t(`charts.periods.${p}`)}
              </button>
            ))}
          </div>

          {loadingChart ? (
            <div role="status" aria-live="polite" className="d-flex align-items-center gap-2 py-5">
              <span className="spinner-border spinner-border-sm text-primary" aria-hidden="true" />
              <span className="text-secondary">{t('charts.loading')}</span>
            </div>
          ) : chartError ? (
            <div
              role="alert"
              className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-2 mb-0"
            >
              <span>{chartError}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-light"
                style={{ minHeight: '2.75rem' }}
                onClick={reloadChart}
              >
                {t('charts.retry')}
              </button>
            </div>
          ) : points.length === 0 ? (
            <div role="status" aria-live="polite" className="text-center py-4">
              <p className="fw-semibold mb-1">{t('charts.empty')}</p>
              <p className="text-secondary small mb-3">{t('charts.emptyHint')}</p>
              <Link
                href="/panel/record"
                className="btn btn-primary d-inline-flex align-items-center"
                style={{ minHeight: '2.75rem' }}
              >
                {t('charts.addActivity')}
              </Link>
            </div>
          ) : (
            <SingleVariableChart
              points={points}
              measure={measure}
              chartType={activeChartType}
              seriesLabel={activeType.name}
            />
          )}
        </>
      )}
    </section>
  );
}
