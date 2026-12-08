'use client';

import { useState } from 'react';
import EmptyState from '@/components/EmptyState';
import LoadingState from '@/components/LoadingState';
import { useToast } from '@/components/ToastProvider';
import { t } from '@/i18n';
import type { ExerciseType, ExerciseTypeInput } from '@/types';
import ExerciseTypeForm from './components/ExerciseTypeForm';
import { useExerciseTypesManager } from './hooks/useExerciseTypesManager';
import { formatActivitiesCount, isExerciseChartType } from './validation';

/**
 * Zarządzanie formami ćwiczeń (SRS: WF-8.1–8.5; DESIGN: MK-6).
 * Obsługuje listę, dodawanie oraz edycję formy ćwiczenia.
 */
export default function ExerciseTypesManager() {
  const toast = useToast();
  const { exerciseTypes, loading, error, reload, createExerciseType, updateExerciseType } =
    useExerciseTypesManager();
  const [adding, setAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<ExerciseType | null>(null);

  const formOpen = adding || editingItem !== null;

  async function handleCreate(payload: ExerciseTypeInput) {
    await createExerciseType(payload);
    setAdding(false);
    toast.success(t('exerciseTypes.createdNotice'));
  }

  async function handleUpdate(payload: ExerciseTypeInput) {
    if (!editingItem) return;
    await updateExerciseType(editingItem.id, payload);
    setEditingItem(null);
    toast.success(t('exerciseTypes.updatedNotice'));
  }

  return (
    <div>
      {!formOpen && !loading && !error && (
        <button
          type="button"
          className="btn btn-primary w-100 mb-3"
          style={{ minHeight: '2.75rem' }}
          onClick={() => {
            setEditingItem(null);
            setAdding(true);
          }}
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

      {editingItem && (
        <ExerciseTypeForm
          key={editingItem.id}
          title={t('exerciseTypes.editFormTitle')}
          existingTypes={exerciseTypes}
          editingId={editingItem.id}
          initialValues={{
            name: editingItem.name,
            chartType: isExerciseChartType(editingItem.chartType) ? editingItem.chartType : 'line',
          }}
          onSubmit={handleUpdate}
          onCancel={() => setEditingItem(null)}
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
        !formOpen && (
          <EmptyState
            title={t('states.noExerciseTypesTitle')}
            description={t('states.noExerciseTypesDescription')}
            action={{
              label: t('states.noExerciseTypesAction'),
              onClick: () => {
                setEditingItem(null);
                setAdding(true);
              },
            }}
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
                <div className="d-flex flex-none gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-primary d-inline-flex align-items-center justify-content-center"
                    style={{ minWidth: '2.75rem', minHeight: '2.75rem' }}
                    aria-label={t('exerciseTypes.editActionLabel', { name: item.name })}
                    onClick={() => {
                      setAdding(false);
                      setEditingItem(item);
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
