'use client';

import { useState } from 'react';
import EmptyState from '@/components/EmptyState';
import LoadingState from '@/components/LoadingState';
import { useToast } from '@/components/ToastProvider';
import { t } from '@/i18n';
import type { ExerciseTypeInput } from '@/types';
import ExerciseTypeForm from './components/ExerciseTypeForm';
import { useExerciseTypesManager } from './hooks/useExerciseTypesManager';
import { formatActivitiesCount, isExerciseChartType } from './validation';

/**
 * Zarządzanie formami ćwiczeń (SRS: WF-8.1, WF-8.4, WF-8.5; DESIGN: MK-6).
 * Etap 1: lista form i dodawanie nowej formy (edycja i usuwanie w kolejnych krokach).
 */
export default function ExerciseTypesManager() {
  const toast = useToast();
  const { exerciseTypes, loading, error, reload, createExerciseType } = useExerciseTypesManager();
  const [adding, setAdding] = useState(false);

  async function handleCreate(payload: ExerciseTypeInput) {
    await createExerciseType(payload);
    setAdding(false);
    toast.success(t('exerciseTypes.createdNotice'));
  }

  return (
    <div>
      {!adding && !loading && !error && (
        <button
          type="button"
          className="btn btn-primary w-100 mb-3"
          style={{ minHeight: '2.75rem' }}
          onClick={() => setAdding(true)}
        >
          {t('exerciseTypes.addButton')}
        </button>
      )}

      {adding && (
        <ExerciseTypeForm
          title={t('exerciseTypes.newFormTitle')}
          existingTypes={exerciseTypes}
          onSubmit={handleCreate}
          onCancel={() => setAdding(false)}
        />
      )}

      {loading ? (
        <LoadingState variant="skeleton" label={t('common.loading')} />
      ) : error ? (
        <EmptyState
          tone="error"
          title={t('states.errorTitle')}
          description={error}
          action={{ label: t('common.retry'), onClick: reload, variant: 'secondary' }}
        />
      ) : exerciseTypes.length === 0 ? (
        !adding && (
          <EmptyState
            title={t('states.noExerciseTypesTitle')}
            description={t('states.noExerciseTypesDescription')}
            action={{ label: t('states.noExerciseTypesAction'), onClick: () => setAdding(true) }}
          />
        )
      ) : (
        <ul className="list-group">
          {exerciseTypes.map((item) => {
            const chartLabel = isExerciseChartType(item.chartType)
              ? t(`exerciseTypes.chartTypeShort.${item.chartType}`)
              : item.chartType;

            return (
              <li
                key={item.id}
                className="list-group-item d-flex justify-content-between align-items-center gap-2 py-3"
              >
                <div className="min-w-0">
                  <div className="fw-semibold text-truncate">{item.name}</div>
                  <div className="small text-secondary">
                    {t('exerciseTypes.chartTypeSummary', { type: chartLabel })}
                    {typeof item.activitiesCount === 'number' &&
                      ` · ${formatActivitiesCount(item.activitiesCount)}`}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
