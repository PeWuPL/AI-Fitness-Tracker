'use client';

import { useCallback, useEffect, useState } from 'react';
import { t } from '@/i18n';
import { ApiError } from '@/lib/api/errors';
import { getCollection } from '@/lib/api/hydra';
import type { ActivityChartParams, ActivityChartPoint } from '@/types';

type FetchState = {
  key: string | null;
  points: ActivityChartPoint[];
  error: string | null;
};

/**
 * Pobiera zagregowane punkty wykresu jednej zmiennej z GET /api/activity_chart.
 * Gdy params === null (np. brak wybranej formy ćwiczenia), zapytanie nie jest wykonywane.
 */
export function useActivityChart(params: ActivityChartParams | null) {
  const [reloadTick, setReloadTick] = useState(0);
  const [state, setState] = useState<FetchState>({ key: null, points: [], error: null });

  const exerciseType = params?.exerciseType;
  const measure = params?.measure;
  const period = params?.period ?? 'day';
  const from = params?.from;
  const to = params?.to;

  const requestKey =
    exerciseType !== undefined && measure !== undefined
      ? `${exerciseType}:${measure}:${period}:${from ?? ''}:${to ?? ''}:${reloadTick}`
      : null;

  const reload = useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  useEffect(() => {
    if (requestKey === null || exerciseType === undefined || measure === undefined) {
      return;
    }

    const controller = new AbortController();
    getCollection<ActivityChartPoint>(
      '/api/activity_chart',
      {
        exerciseType,
        measure,
        period,
        from,
        to,
      },
      { signal: controller.signal },
    )
      .then((collection) => {
        if (controller.signal.aborted) return;
        setState({ key: requestKey, points: collection.member ?? [], error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof ApiError && err.status === null
            ? t('errors.network')
            : t('charts.loadError');
        setState({ key: requestKey, points: [], error: message });
      });

    return () => {
      controller.abort();
    };
  }, [requestKey, exerciseType, measure, period, from, to]);

  const loading = requestKey !== null && state.key !== requestKey;
  const points = requestKey !== null && state.key === requestKey ? state.points : [];
  const error = requestKey !== null && state.key === requestKey ? state.error : null;

  return { points, loading, error, reload };
}
