/** Dopuszczalne typy wykresu dla formy ćwiczenia (WF-8.1). */
export const EXERCISE_CHART_TYPES = ['line', 'bar'] as const;
export type ExerciseChartType = (typeof EXERCISE_CHART_TYPES)[number];

/** Forma ćwiczenia (backend: ExerciseType, grupa exercise_type:read). */
export type ExerciseType = {
  id: number;
  name: string;
  chartType: string;
  /** Opcjonalna liczba powiązanych aktywności (WF-8.5, gdy API ją udostępni). */
  activitiesCount?: number;
};

/** Dane wysyłane przy tworzeniu/edycji formy ćwiczenia (WF-8.1, WF-8.2; bez jednostki — R-3). */
export type ExerciseTypeInput = {
  name: string;
  chartType: ExerciseChartType;
};

/** Forma osadzona w aktywności (grupa activity:read). */
export type ExerciseTypeRef = Pick<ExerciseType, 'id' | 'name'>;
