import { t } from '@/i18n';
import type { ExerciseType } from '@/types';

type ExerciseTypeFieldProps = {
  exerciseTypes: ExerciseType[];
  loading: boolean;
  loadError: string | null;
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onRetry: () => void;
};

export default function ExerciseTypeField({
  exerciseTypes,
  loading,
  loadError,
  value,
  error,
  disabled,
  onChange,
  onRetry,
}: ExerciseTypeFieldProps) {
  return (
    <div className="mb-3">
      <label htmlFor="activity-exercise-type" className="form-label">
        {t('record.exerciseTypeLabel')}
      </label>
      {loading ? (
        <div className="form-control text-secondary">{t('record.exerciseTypesLoading')}</div>
      ) : loadError ? (
        <div className="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-2 py-2 mb-0">
          <span>{loadError}</span>
          <button type="button" className="btn btn-sm btn-outline-warning" onClick={onRetry}>
            {t('record.retry')}
          </button>
        </div>
      ) : exerciseTypes.length === 0 ? (
        <div className="alert alert-secondary py-2 mb-0">{t('record.exerciseTypesEmpty')}</div>
      ) : (
        <>
          <select
            id="activity-exercise-type"
            name="exerciseTypeId"
            className={`form-select${error ? ' is-invalid' : ''}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'activity-exercise-type-error' : undefined}
            disabled={disabled}
          >
            <option value="">{t('record.exerciseTypePlaceholder')}</option>
            {exerciseTypes.map((type) => (
              <option key={type.id} value={String(type.id)}>
                {type.name}
              </option>
            ))}
          </select>
          {error && (
            <div id="activity-exercise-type-error" className="invalid-feedback">
              {error}
            </div>
          )}
        </>
      )}
    </div>
  );
}
