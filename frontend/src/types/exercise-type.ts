/** Forma ćwiczenia (backend: ExerciseType, grupa exercise_type:read). */
export type ExerciseType = {
  id: number;
  name: string;
  chartType: string;
};

/** Forma osadzona w aktywności (grupa activity:read). */
export type ExerciseTypeRef = Pick<ExerciseType, 'id' | 'name'>;
