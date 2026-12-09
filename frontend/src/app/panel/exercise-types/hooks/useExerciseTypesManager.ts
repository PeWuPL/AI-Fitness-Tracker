'use client';

import { useCallback, useEffect, useState } from 'react';
import { t } from '@/i18n';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import { getCollection } from '@/lib/api/hydra';
import type { ExerciseType, ExerciseTypeInput } from '@/types';

function sortByName(items: readonly ExerciseType[]): ExerciseType[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name, 'pl'));
}

/**
 * Zarządza pobieraniem, tworzeniem, edycją i usuwaniem form ćwiczeń (/api/exercise_types).
 */
export function useExerciseTypesManager() {
  const [reloadTick, setReloadTick] = useState(0);
  const [state, setState] = useState<{
    tick: number;
    items: ExerciseType[];
    error: string | null;
  }>({ tick: -1, items: [], error: null });

  const reload = useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    getCollection<ExerciseType>('/api/exercise_types', undefined, { signal: controller.signal })
      .then((collection) => {
        if (!active) return;
        setState({
          tick: reloadTick,
          items: sortByName(collection.member ?? []),
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) return;
        const message =
          err instanceof ApiError && err.status === null
            ? t('errors.network')
            : t('exerciseTypes.loadError');
        setState({ tick: reloadTick, items: [], error: message });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadTick]);

  const createExerciseType = useCallback(async (payload: ExerciseTypeInput) => {
    const { data } = await api.post<ExerciseType>('/api/exercise_types', payload);
    setState((prev) => ({
      ...prev,
      items: sortByName([...prev.items, data]),
    }));
    return data;
  }, []);

  const updateExerciseType = useCallback(async (id: number, payload: ExerciseTypeInput) => {
    // API Platform dla PATCH wymaga application/merge-patch+json.
    const { data } = await api.patch<ExerciseType>(`/api/exercise_types/${id}`, payload, {
      headers: { 'Content-Type': 'application/merge-patch+json' },
    });
    setState((prev) => ({
      ...prev,
      items: sortByName(prev.items.map((item) => (item.id === id ? data : item))),
    }));
    return data;
  }, []);

  const deleteExerciseType = useCallback(async (id: number) => {
    await api.delete(`/api/exercise_types/${id}`);
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  }, []);

  const loading = state.tick !== reloadTick;

  return {
    exerciseTypes: state.items,
    loading,
    error: state.error,
    reload,
    createExerciseType,
    updateExerciseType,
    deleteExerciseType,
  };
}
