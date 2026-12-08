'use client';

import { useCallback, useEffect, useState } from 'react';
import { t } from '@/i18n';
import { ApiError } from '@/lib/api/errors';
import { getCollection } from '@/lib/api/hydra';
import type { ExerciseType } from '@/types';

export function useExerciseTypes() {
  const [exerciseTypes, setExerciseTypes] = useState<ExerciseType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const collection = await getCollection<ExerciseType>('/api/exercise_types');
      setExerciseTypes(collection.member ?? []);
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === null) {
        setError(t('errors.network'));
      } else {
        setError(t('record.exerciseTypesError'));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCollection<ExerciseType>('/api/exercise_types')
      .then((collection) => {
        if (!active) return;
        setExerciseTypes(collection.member ?? []);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === null) {
          setError(t('errors.network'));
        } else {
          setError(t('record.exerciseTypesError'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { exerciseTypes, loading, error, reload };
}
