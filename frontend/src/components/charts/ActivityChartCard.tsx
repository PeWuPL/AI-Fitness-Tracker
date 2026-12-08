'use client';

import { useId, useState } from 'react';
import EmptyState from '@/components/EmptyState';
import LoadingState from '@/components/LoadingState';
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
  const id = useId();
  const exerciseTypeSelectId = `${id}-exercise-type`;
  const measureSelectId = `${id}-measure`;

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
        <LoadingState variant="inline" label={t('charts.loading')} className="py-4" />
      ) : typesError ? (
        <EmptyState
          tone="error"
          title={t('states.errorTitle')}
          description={typesError}
          action={{ label: t('common.retry'), onClick: reloadTypes, variant: 'secondary' }}
          className="border-0 bg-transparent py-3"
        />
      ) : !activeType ? (
        <EmptyState
          tone="empty"
          title={t('states.noExerciseTypesTitle')}
          description={t('charts.noTypes')}
          action={{ label: t('charts.addActivity'), href: '/panel/record' }}
          className="border-0 bg-transparent py-3"
        />
      ) : (
        <>
          <div className="row g-2 mb-3">
            <div className="col-12 col-sm-6">
              <label
                htmlFor={exerciseTypeSelectId}
                className="form-label small text-secondary mb-1"
              >
                {t('charts.exerciseTypeLabel')}
              </label>
              <select
                id={exerciseTypeSelectId}
                className="form-select"
                style={{ minHeight: '2.75rem' }}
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
              <label htmlFor={measureSelectId} className="form-label small text-secondary mb-1">
                {t('charts.measureLabel')}
              </label>
              <select
                id={measureSelectId}
                className="form-select"
                style={{ minHeight: '2.75rem' }}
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
            <LoadingState variant="inline" label={t('charts.loading')} className="py-5" />
          ) : chartError ? (
            <EmptyState
              tone="error"
              title={t('states.errorTitle')}
              description={chartError}
              action={{ label: t('common.retry'), onClick: reloadChart, variant: 'secondary' }}
              className="border-0 bg-transparent py-3"
            />
          ) : points.length === 0 ? (
            <EmptyState
              tone="empty"
              title={t('charts.empty')}
              description={t('charts.emptyHint')}
              action={{ label: t('charts.addActivity'), href: '/panel/record' }}
              className="border-0 bg-transparent py-3"
            />
          ) : (
            <SingleVariableChart
              points={points}
              measure={measure}
              chartType={activeChartType}
              seriesLabel={activeType.name}
              period={period}
            />
          )}
        </>
      )}
    </section>
  );
}
