'use client';

import { useMemo, useSyncExternalStore } from 'react';
import type { ChartData, ChartOptions } from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { t } from '@/i18n';
import {
  formatDate,
  formatDistance,
  formatDuration,
  formatKcal,
  formatNumber,
  formatPace,
} from '@/lib/format';
import type { ActivityChartPoint, ChartDisplayType, ChartMeasure, ChartPeriod } from '@/types';
import './chart-setup';

export type SingleVariableChartProps = {
  points: readonly ActivityChartPoint[];
  measure: ChartMeasure;
  chartType: ChartDisplayType;
  seriesLabel: string;
  period?: ChartPeriod;
  ariaLabel?: string;
  height?: number;
};

const ACCENT = '#1fd1c3';
const ACCENT_FILL = 'rgba(31, 209, 195, 0.16)';
const BAR_FILL = 'rgba(31, 209, 195, 0.65)';
const MAX_HIGHLIGHT = '#3ddc84';
const AXIS_TEXT = '#9aa0aa';
const GRID_COLOR = 'rgba(255, 255, 255, 0.08)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const monthFormat = new Intl.DateTimeFormat('pl-PL', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener('change', onStoreChange);
  return () => mediaQuery.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);
}

/** Formatuje wartość miary zgodnie z locale pl-PL i jednostką z SRS/DESIGN. */
export function formatChartMeasureValue(measure: ChartMeasure, value: number): string {
  switch (measure) {
    case 'caloriesBurned':
      return formatKcal(value);
    case 'distanceKm':
      return formatDistance(value);
    case 'durationSeconds':
      return formatDuration(value);
    case 'paceSecondsPerKm':
      return formatPace(value);
    case 'heartRate':
      return `${formatNumber(value, 0)} bpm`;
    case 'vo2Max':
      return formatNumber(value, 1);
    case 'steps':
      return formatNumber(value, 0);
  }
}

/** Skrócona etykieta osi X (`MM.RRRR` dla miesięcy lub `DD.MM` dla dni/tygodni). */
function formatAxisPeriod(periodValue: string, period: ChartPeriod): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(periodValue);
  if (!m) return periodValue;
  return period === 'month' ? `${m[2]}.${m[1]}` : `${m[3]}.${m[2]}`;
}

/** Pełna etykieta okresu dla podpowiedzi tooltipa i wyróżnienia maksimum. */
function formatFullPeriod(periodValue: string, period: ChartPeriod): string {
  if (period === 'month') {
    const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(periodValue);
    if (!m) return periodValue;
    return monthFormat.format(new Date(Date.UTC(+m[1], +m[2] - 1, 1)));
  }
  if (period === 'week') {
    return t('charts.weekOf', { date: formatDate(periodValue) });
  }
  return formatDate(periodValue);
}

function findMaxIndex(points: readonly ActivityChartPoint[]): number {
  if (points.length === 0) return -1;
  let maxIdx = 0;
  for (let i = 1; i < points.length; i += 1) {
    if (points[i].value > points[maxIdx].value) {
      maxIdx = i;
    }
  }
  return maxIdx;
}

/**
 * Wykres pojedynczej zmiennej (SRS: WF-4.1, WF-4.3, WF-12.10, WF-12.11, WF-12.17; DESIGN: MK-0.2, MK-1.1).
 * Obsługuje typ liniowy i słupkowy oraz wyróżnia maksimum kształtem, kolorem i opisem.
 */
export default function SingleVariableChart({
  points,
  measure,
  chartType,
  seriesLabel,
  period = 'day',
  ariaLabel,
  height = 220,
}: SingleVariableChartProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const maxIndex = useMemo(() => findMaxIndex(points), [points]);
  const labels = useMemo(
    () => points.map((p) => formatAxisPeriod(p.period, period)),
    [points, period],
  );
  const values = useMemo(() => points.map((p) => p.value), [points]);

  const sharedPlugins = useMemo(
    () => ({
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1f2229',
        borderColor: '#3a3f4a',
        borderWidth: 1,
        titleColor: '#e6e8eb',
        bodyColor: '#e6e8eb',
        callbacks: {
          title: (items: { dataIndex: number }[]) => {
            const idx = items[0]?.dataIndex ?? -1;
            const point = idx >= 0 ? points[idx] : undefined;
            return point ? formatFullPeriod(point.period, period) : '';
          },
          label: (item: { dataIndex: number }) => {
            const point = points[item.dataIndex];
            if (!point) return '';
            const formatted = formatChartMeasureValue(measure, point.value);
            return `${seriesLabel}: ${formatted} (${t('charts.countLabel', {
              count: point.count,
            })})`;
          },
        },
      },
    }),
    [points, measure, seriesLabel, period],
  );

  const sharedScales = useMemo(
    () => ({
      x: {
        ticks: { color: AXIS_TEXT, maxRotation: 0, autoSkipPadding: 12 },
        grid: { color: GRID_COLOR },
      },
      y: {
        beginAtZero:
          measure !== 'heartRate' && measure !== 'vo2Max' && measure !== 'paceSecondsPerKm',
        ticks: {
          color: AXIS_TEXT,
          precision: measure === 'steps' || measure === 'heartRate' ? 0 : undefined,
          callback: (tickValue: string | number) => {
            const numeric = Number(tickValue);
            if (!Number.isFinite(numeric) || numeric < 0) return '';
            return formatChartMeasureValue(measure, numeric);
          },
        },
        grid: { color: GRID_COLOR },
      },
    }),
    [measure],
  );

  const lineOptions: ChartOptions<'line'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: prefersReducedMotion ? false : undefined,
      interaction: { mode: 'index', intersect: false },
      plugins: sharedPlugins,
      scales: sharedScales,
    }),
    [prefersReducedMotion, sharedPlugins, sharedScales],
  );

  const barOptions: ChartOptions<'bar'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: prefersReducedMotion ? false : undefined,
      interaction: { mode: 'index', intersect: false },
      plugins: sharedPlugins,
      scales: sharedScales,
    }),
    [prefersReducedMotion, sharedPlugins, sharedScales],
  );

  const lineData: ChartData<'line', number[], string> = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: seriesLabel,
          data: values,
          borderColor: ACCENT,
          backgroundColor: ACCENT_FILL,
          fill: true,
          tension: 0.25,
          borderWidth: 2,
          // Wyróżnienie maksimum kształtem i rozmiarem punktu — nie tylko kolorem (WF-12.10).
          pointStyle: points.map((_, idx) => (idx === maxIndex ? 'rectRot' : 'circle')),
          pointRadius: points.map((_, idx) => (idx === maxIndex ? 6 : 3.5)),
          pointHoverRadius: 7,
          pointBackgroundColor: points.map((_, idx) => (idx === maxIndex ? MAX_HIGHLIGHT : ACCENT)),
          pointBorderColor: points.map((_, idx) => (idx === maxIndex ? '#e6e8eb' : ACCENT)),
        },
      ],
    }),
    [labels, seriesLabel, values, points, maxIndex],
  );

  const barData: ChartData<'bar', number[], string> = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: seriesLabel,
          data: values,
          backgroundColor: points.map((_, idx) => (idx === maxIndex ? MAX_HIGHLIGHT : BAR_FILL)),
          borderColor: points.map((_, idx) => (idx === maxIndex ? '#e6e8eb' : ACCENT)),
          borderWidth: points.map((_, idx) => (idx === maxIndex ? 2 : 1)),
          borderRadius: 6,
        },
      ],
    }),
    [labels, seriesLabel, values, points, maxIndex],
  );

  const maxPoint = maxIndex >= 0 ? points[maxIndex] : null;
  const fallback =
    ariaLabel ??
    t('charts.canvasFallback', {
      measure: t(`charts.measures.${measure}`),
      exerciseType: seriesLabel,
    });

  return (
    <div>
      <div style={{ position: 'relative', height }}>
        {chartType === 'bar' ? (
          <Bar
            data={barData}
            options={barOptions}
            role="img"
            aria-label={fallback}
            fallbackContent={<p className="text-secondary small mb-0">{fallback}</p>}
          />
        ) : (
          <Line
            data={lineData}
            options={lineOptions}
            role="img"
            aria-label={fallback}
            fallbackContent={<p className="text-secondary small mb-0">{fallback}</p>}
          />
        )}
      </div>
      {maxPoint && (
        <p className="small text-secondary mt-2 mb-0">
          {t('charts.maxPoint', {
            value: formatChartMeasureValue(measure, maxPoint.value),
            period: formatFullPeriod(maxPoint.period, period),
          })}
        </p>
      )}
    </div>
  );
}
