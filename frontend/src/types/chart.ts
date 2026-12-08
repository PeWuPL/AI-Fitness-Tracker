/** Dopuszczalne typy wykresu pojedynczej zmiennej (ExerciseType.chartType). */
export const CHART_TYPES = ['line', 'bar'] as const;
export type ChartDisplayType = (typeof CHART_TYPES)[number];

/** Miary obsługiwane przez GET /api/activity_chart (ActivityChartPoint::MEASURE_NAMES). */
export const CHART_MEASURES = [
  'caloriesBurned',
  'distanceKm',
  'steps',
  'durationSeconds',
  'paceSecondsPerKm',
  'heartRate',
  'vo2Max',
] as const;
export type ChartMeasure = (typeof CHART_MEASURES)[number];

/** Okresy agregacji w GET /api/activity_chart (ActivityChartPoint::PERIODS). */
export const CHART_PERIODS = ['day', 'week', 'month'] as const;
export type ChartPeriod = (typeof CHART_PERIODS)[number];

/** Punkt danych z GET /api/activity_chart. */
export type ActivityChartPoint = {
  /** Początek okresu: dzień, poniedziałek tygodnia lub 1. dzień miesiąca (RRRR-MM-DD). */
  period: string;
  /** Suma (dystans, czas, kroki, kcal) lub średnia (tempo, tętno, VO2 max) w okresie. */
  value: number;
  /** Liczba aktywności w okresie. */
  count: number;
};

export type ActivityChartParams = {
  exerciseType: number;
  measure: ChartMeasure;
  period?: ChartPeriod;
  from?: string;
  to?: string;
};

/** Normalizuje wartość chartType z API do bezpiecznego wariantu 'line' | 'bar'. */
export function normalizeChartType(value?: string | null): ChartDisplayType {
  return value === 'bar' ? 'bar' : 'line';
}
