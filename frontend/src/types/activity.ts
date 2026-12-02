import type { ExerciseTypeRef } from './exercise-type';

/**
 * Aktywność (backend: Activity, grupa activity:read).
 * Pola DECIMAL (`distanceKm`, `vo2Max`, `caloriesBurned`) API zwraca jako stringi.
 * Wszystkie miary są opcjonalne, ale co najmniej jedna musi być ustawiona (WF-7.6).
 */
export type Activity = {
  id: number;
  exerciseType: ExerciseTypeRef;
  /** Data i godzina rozpoczęcia, czas lokalny bez strefy, format `RRRR-MM-DDTHH:mm` (WIL-2). */
  date: string;
  title: string | null;
  distanceKm: string | null;
  durationSeconds: number | null;
  /** Średnie tempo w sekundach na km (330 = 5:30 /km). */
  paceSecondsPerKm: number | null;
  heartRate: number | null;
  vo2Max: string | null;
  steps: number | null;
  caloriesBurned: string | null;
  /** Wyliczane przez API (WF-6.13); null, gdy brak kalorii lub kroków. */
  caloriesPer1000Steps: number | null;
};

export const ACTIVITY_SORT_FIELDS = ['date', 'steps', 'caloriesBurned'] as const;
export type ActivitySortField = (typeof ACTIVITY_SORT_FIELDS)[number];
export type SortOrder = 'asc' | 'desc';

/** Parametry zapytania GET /api/activities (filtrowanie i sortowanie). */
export type ActivityListParams = {
  /** Data od (włącznie), RRRR-MM-DD. */
  from?: string;
  /** Data do (włącznie), RRRR-MM-DD. */
  to?: string;
  /** ID formy ćwiczenia. */
  exerciseType?: number;
  sort?: ActivitySortField;
  order?: SortOrder;
};

/** Dane wysyłane przy tworzeniu/edycji aktywności (zapis pojawi się w API w zadaniach CRUD). */
export type ActivityInput = Partial<
  Omit<Activity, 'id' | 'exerciseType' | 'caloriesPer1000Steps'>
> & {
  /** IRI formy, np. `/api/exercise_types/1`. */
  exerciseType: string;
};
