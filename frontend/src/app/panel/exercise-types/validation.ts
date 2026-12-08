import { t } from '@/i18n';
import {
  EXERCISE_CHART_TYPES,
  type ExerciseChartType,
  type ExerciseType,
  type ExerciseTypeInput,
} from '@/types';

export const EXERCISE_TYPE_NAME_MAX = 100;

export type ExerciseTypeFormValues = {
  name: string;
  chartType: ExerciseChartType;
};

export type ExerciseTypeFormErrors = Partial<Record<keyof ExerciseTypeFormValues, string>>;

export function isExerciseChartType(value: string): value is ExerciseChartType {
  return (EXERCISE_CHART_TYPES as readonly string[]).includes(value);
}

/** Formatuje liczbę aktywności przy formie (SRS: WF-8.5, DESIGN: MK-6.2). */
export function formatActivitiesCount(count: number): string {
  if (count === 1) return t('exerciseTypes.activitiesCountOne');
  return t('exerciseTypes.activitiesCountMany', { count });
}

/** Walidacja po stronie klienta (WF-8.1, WF-8.4) przed wysłaniem żądania do API. */
export function validateExerciseTypeForm(
  values: ExerciseTypeFormValues,
  existing: readonly ExerciseType[],
  ignoreId?: number,
): { errors: ExerciseTypeFormErrors; payload: ExerciseTypeInput | null } {
  const errors: ExerciseTypeFormErrors = {};
  const trimmedName = values.name.trim();

  if (!trimmedName) {
    errors.name = t('exerciseTypes.validation.nameRequired');
  } else if (trimmedName.length > EXERCISE_TYPE_NAME_MAX) {
    errors.name = t('exerciseTypes.validation.nameTooLong');
  } else {
    const normalized = trimmedName.toLocaleLowerCase('pl');
    const duplicate = existing.some(
      (item) => item.id !== ignoreId && item.name.trim().toLocaleLowerCase('pl') === normalized,
    );
    if (duplicate) {
      errors.name = t('exerciseTypes.validation.nameDuplicate');
    }
  }

  if (!isExerciseChartType(values.chartType)) {
    errors.chartType = t('exerciseTypes.validation.chartTypeRequired');
  }

  if (Object.keys(errors).length > 0) {
    return { errors, payload: null };
  }

  return {
    errors: {},
    payload: {
      name: trimmedName,
      chartType: values.chartType,
    },
  };
}
