import type { ExerciseTypeRef } from './exercise-type';

/** Profil zalogowanego użytkownika. Hasło/hash nigdy nie trafia do frontendu. */
export type User = {
  id: number;
  email: string;
  firstName: string | null;
  age: number | null;
  weight: string | null;
  height: string | null;
  favoriteExerciseType: ExerciseTypeRef | null;
};

export type LoginRequest = { email: string; password: string };
export type RegisterRequest = LoginRequest & {
  repeatPassword: string;
  privacyPolicyAccepted: boolean;
  firstName?: string;
};
