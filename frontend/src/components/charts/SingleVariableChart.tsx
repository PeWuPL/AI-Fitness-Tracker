'use client';

import { useMemo } from 'react';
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
import type { ActivityChartPoint, ChartDisplayType, ChartMeasure } from '@/types';
import './chart-setup';

export type SingleVariableChartProps = {
  points: readonly ActivityChartPoint[];
  measure: ChartMeasure;
  chartType: ChartDisplayType;
  seriesLabel: string;
  ariaLabel?: string;
  height?: number;
};

const ACCENT = '#1fd1c3';
const ACCENT_FILL = 'rgba(31, 209, 195, 0.16)';
const BAR_FILL = 'rgba(31, 209, 195, 0.65)';
const MAX_HIGHLIGHT = '#3ddc84';
const AXIS_TEXT = '#9aa0aa';
const GRID_COLOR = 'rgba(255, 255, 255, 0.08)';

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

/** Skrócona etykieta osi X (`RRRR-MM-DD` → `DD.MM`). */
function formatAxisPeriod(period: string): string {
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(period);
  return m ? `${m[2]}.${m[1]}` : period;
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
 * Wykres pojedynczej zmiennej (SRS: WF-4.1, WF-4.3, WF-12.10, WF-12.17; DESIGN: MK-0.2, MK-1.1).
 * Obsługuje typ liniowy i słupkowy oraz wyróżnia maksimum kształtem, kolorem i opisem.
 */
export default function SingleVariableChart({
  points,
  measure,
  chartType,
  seriesLabel,
  ariaLabel,
  height = 220,
}: SingleVariableChartProps) {
  const maxIndex = useMemo(() => findMaxIndex(points), [points]);
  const labels = useMemo(() => points.map((p) => formatAxisPeriod(p.period)), [points]);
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
            return point ? formatDate(point.period) : '';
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
    [points, measure, seriesLabel],
  );

  const sharedScales = useMemo(
    () => ({
      x: {
        ticks: { color: AXIS_TEXT, maxRotation: 0, autoSkipPadding: 12 },
        grid: { color: GRID_COLOR },
      },
      y: {
        beginAtZero: measure !== 'heartRate' && measure !== 'vo2Max',
        ticks: {
          color: AXIS_TEXT,
          callback: (tickValue: string | number) =>
            formatChartMeasureValue(measure, Number(tickValue)),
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
      interaction: { mode: 'index', intersect: false },
      plugins: sharedPlugins,
      scales: sharedScales,
    }),
    [sharedPlugins, sharedScales],
  );

  const barOptions: ChartOptions<'bar'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: sharedPlugins,
      scales: sharedScales,
    }),
    [sharedPlugins, sharedScales],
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
      <div style={{ height }}>
        {chartType === 'bar' ? (
          <Bar
            data={barData}
            options={barOptions}
            aria-label={fallback}
            fallbackContent={<p className="text-secondary small mb-0">{fallback}</p>}
          />
        ) : (
          <Line
            data={lineData}
            options={lineOptions}
            aria-label={fallback}
            fallbackContent={<p className="text-secondary small mb-0">{fallback}</p>}
          />
        )}
      </div>
      {maxPoint && (
        <p className="small text-secondary mt-2 mb-0">
          {t('charts.maxPoint', {
            value: formatChartMeasureValue(measure, maxPoint.value),
            period: formatDate(maxPoint.period),
          })}
        </p>
      )}
    </div>
  );
}
