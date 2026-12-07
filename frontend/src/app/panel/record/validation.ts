import { t } from '@/i18n';
import type { ActivityInput } from '@/types';

export const ACTIVITY_LIMITS = {
  titleMax: 100,
  stepsMax: 200_000,
  caloriesMax: 20_000,
  distanceMax: 1_000,
  durationSecondsMax: 86_400,
  paceSecondsMax: 3_600,
  heartRateMax: 250,
  vo2Max: 100,
} as const;

export type ActivityFormValues = {
  exerciseTypeId: string;
  date: string;
  title: string;
  steps: string;
  caloriesBurned: string;
  distanceKm: string;
  durationMinutes: string;
  pace: string;
  heartRate: string;
  vo2Max: string;
};

export type ActivityFormField = keyof ActivityFormValues | 'measures';
export type ActivityFormErrors = Partial<Record<ActivityFormField, string>>;

/** Zwraca bieżącą lokalną datę i godzinę w formacie `YYYY-MM-DDTHH:mm` (dla `<input type="datetime-local">`). */
export function getCurrentLocalDateTime(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function normalizeDecimal(raw: string): string {
  return raw.trim().replace(',', '.');
}

function parseNonNegativeInt(raw: string, max: number): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num) || num < 0 || num > max) return null;
  return num;
}

function parsePositiveInt(raw: string, max: number): number | null {
  const num = parseNonNegativeInt(raw, max);
  return num !== null && num > 0 ? num : null;
}

function parseDecimalString(
  raw: string,
  options: { min: number; max: number; allowZero: boolean; maxDecimals: number },
): string | null {
  const normalized = normalizeDecimal(raw);
  if (!/^\d+(?:\.\d+)?$/.test(normalized)) return null;
  const [, decimals] = normalized.split('.');
  if (decimals && decimals.length > options.maxDecimals) return null;
  const num = Number(normalized);
  if (!Number.isFinite(num)) return null;
  if (options.allowZero ? num < options.min : num <= options.min) return null;
  if (num > options.max) return null;
  return normalized;
}

/** Parsuje tempo w formacie `m:ss` (np. `5:30` → `330` s/km). */
export function parsePaceSeconds(raw: string): number | null {
  const match = /^(\d{1,2}):([0-5]\d)$/.exec(raw.trim());
  if (!match) return null;
  const seconds = Number(match[1]) * 60 + Number(match[2]);
  if (seconds <= 0 || seconds > ACTIVITY_LIMITS.paceSecondsMax) return null;
  return seconds;
}

/** Parsuje czas w minutach (całkowite lub dziesiętne, np. `28,5` → `1710` s). */
export function parseDurationSeconds(raw: string): number | null {
  const normalized = normalizeDecimal(raw);
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;
  const minutes = Number(normalized);
  if (!Number.isFinite(minutes) || minutes <= 0) return null;
  const seconds = Math.round(minutes * 60);
  if (seconds <= 0 || seconds > ACTIVITY_LIMITS.durationSecondsMax) return null;
  return seconds;
}

function parseLocalDateTime(raw: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(raw.trim());
  if (!match) return null;
  const [, y, mo, d, h, mi] = match;
  const date = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
  if (
    date.getFullYear() !== Number(y) ||
    date.getMonth() !== Number(mo) - 1 ||
    date.getDate() !== Number(d) ||
    date.getHours() !== Number(h) ||
    date.getMinutes() !== Number(mi)
  ) {
    return null;
  }
  return date;
}

/** Wylicza wskaźnik „kcal na 1000 kroków” do podglądu w formularzu (WF-6.13). */
export function computeCaloriesPer1000Steps(stepsRaw: string, caloriesRaw: string): number | null {
  const steps = parsePositiveInt(stepsRaw, ACTIVITY_LIMITS.stepsMax);
  const calories = parseDecimalString(caloriesRaw, {
    min: 0,
    max: ACTIVITY_LIMITS.caloriesMax,
    allowZero: true,
    maxDecimals: 2,
  });
  if (steps === null || calories === null) return null;
  return Math.round(((Number(calories) * 1000) / steps) * 10) / 10;
}

export type ValidatedActivityResult =
  { ok: true; payload: ActivityInput } | { ok: false; errors: ActivityFormErrors };

/** Waliduje formularz i buduje payload zgodny z `POST /api/activities` (SRS: WF-7.5, WF-7.6). */
export function validateActivityForm(
  values: ActivityFormValues,
  now = new Date(),
): ValidatedActivityResult {
  const errors: ActivityFormErrors = {};

  if (!/^\d+$/.test(values.exerciseTypeId.trim())) {
    errors.exerciseTypeId = t('record.validation.exerciseTypeRequired');
  }

  const trimmedDate = values.date.trim();
  if (!trimmedDate) {
    errors.date = t('record.validation.dateRequired');
  } else {
    const parsedDate = parseLocalDateTime(trimmedDate);
    if (!parsedDate) {
      errors.date = t('record.validation.dateInvalid');
    } else if (parsedDate.getTime() > now.getTime() + 60_000) {
      errors.date = t('record.validation.dateFuture');
    }
  }

  const trimmedTitle = values.title.trim();
  if (trimmedTitle.length > ACTIVITY_LIMITS.titleMax) {
    errors.title = t('record.validation.titleTooLong');
  }

  let hasAnyMeasure = false;
  const payload: ActivityInput = {
    exerciseType: `/api/exercise_types/${values.exerciseTypeId.trim()}`,
    date: trimmedDate,
    ...(trimmedTitle ? { title: trimmedTitle } : {}),
  };

  if (values.steps.trim() !== '') {
    const steps = parseNonNegativeInt(values.steps, ACTIVITY_LIMITS.stepsMax);
    if (steps === null) {
      errors.steps = t('record.validation.stepsInvalid');
    } else {
      payload.steps = steps;
      hasAnyMeasure = true;
    }
  }

  if (values.caloriesBurned.trim() !== '') {
    const calories = parseDecimalString(values.caloriesBurned, {
      min: 0,
      max: ACTIVITY_LIMITS.caloriesMax,
      allowZero: true,
      maxDecimals: 2,
    });
    if (calories === null) {
      errors.caloriesBurned = t('record.validation.caloriesInvalid');
    } else {
      payload.caloriesBurned = calories;
      hasAnyMeasure = true;
    }
  }

  if (values.distanceKm.trim() !== '') {
    const distance = parseDecimalString(values.distanceKm, {
      min: 0,
      max: ACTIVITY_LIMITS.distanceMax,
      allowZero: true,
      maxDecimals: 2,
    });
    if (distance === null) {
      errors.distanceKm = t('record.validation.distanceInvalid');
    } else {
      payload.distanceKm = distance;
      hasAnyMeasure = true;
    }
  }

  if (values.durationMinutes.trim() !== '') {
    const duration = parseDurationSeconds(values.durationMinutes);
    if (duration === null) {
      errors.durationMinutes = t('record.validation.durationInvalid');
    } else {
      payload.durationSeconds = duration;
      hasAnyMeasure = true;
    }
  }

  if (values.pace.trim() !== '') {
    const pace = parsePaceSeconds(values.pace);
    if (pace === null) {
      errors.pace = t('record.validation.paceInvalid');
    } else {
      payload.paceSecondsPerKm = pace;
      hasAnyMeasure = true;
    }
  }

  if (values.heartRate.trim() !== '') {
    const heartRate = parsePositiveInt(values.heartRate, ACTIVITY_LIMITS.heartRateMax);
    if (heartRate === null) {
      errors.heartRate = t('record.validation.heartRateInvalid');
    } else {
      payload.heartRate = heartRate;
      hasAnyMeasure = true;
    }
  }

  if (values.vo2Max.trim() !== '') {
    const vo2Max = parseDecimalString(values.vo2Max, {
      min: 0,
      max: ACTIVITY_LIMITS.vo2Max,
      allowZero: false,
      maxDecimals: 1,
    });
    if (vo2Max === null) {
      errors.vo2Max = t('record.validation.vo2MaxInvalid');
    } else {
      payload.vo2Max = vo2Max;
      hasAnyMeasure = true;
    }
  }

  const hasMeasureFieldErrors = Boolean(
    errors.steps ||
    errors.caloriesBurned ||
    errors.distanceKm ||
    errors.durationMinutes ||
    errors.pace ||
    errors.heartRate ||
    errors.vo2Max,
  );

  if (!hasAnyMeasure && !hasMeasureFieldErrors) {
    errors.measures = t('record.validation.measureRequired');
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, payload };
}
