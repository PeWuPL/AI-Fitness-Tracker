import { t } from '@/i18n';
import styles from './state-cards.module.css';

export type LoadingStateProps = {
  /** Tekst ogłaszany przez czytnik ekranu i widoczny w wariantach 'card' oraz 'inline'. */
  label?: string;
  /** 'card' (domyślny boks), 'inline' (wiersz w sekcji/polu) lub 'skeleton' (placeholdery). */
  variant?: 'card' | 'inline' | 'skeleton';
  /** Liczba wierszy szkieletu w wariancie 'skeleton' (domyślnie 3). */
  lines?: number;
  className?: string;
};

/**
 * Wspólny komponent stanu ładowania z ogłoszeniem aria-live (SRS: WF-12.4, WF-12.11).
 */
export default function LoadingState({
  label,
  variant = 'card',
  lines = 3,
  className,
}: LoadingStateProps) {
  const resolvedLabel = label ?? t('states.loadingDefault');

  if (variant === 'inline') {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={`${styles.inlineLoading}${className ? ` ${className}` : ''}`}
      >
        <span
          className={`spinner-border spinner-border-sm text-primary ${styles.spinner}`}
          aria-hidden="true"
        />
        <span>{resolvedLabel}</span>
      </div>
    );
  }

  if (variant === 'skeleton') {
    const count = Math.max(1, Math.min(lines, 8));
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={`card card-body${className ? ` ${className}` : ''}`}
      >
        {/* Tekst dostępny wyłącznie dla czytników ekranu — wizualnie wyświetlamy szkielet. */}
        <span className="visually-hidden">{resolvedLabel}</span>
        <div className={styles.skeletonList} aria-hidden="true">
          {Array.from({ length: count }, (_, idx) => (
            <div
              key={idx}
              className={`${styles.skeletonLine}${
                idx === count - 1 && count > 1 ? ` ${styles.skeletonLineShort}` : ''
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`card card-body ${styles.stateCard}${className ? ` ${className}` : ''}`}
    >
      <span className={`spinner-border text-primary ${styles.spinner}`} aria-hidden="true" />
      <p className="text-secondary mb-0">{resolvedLabel}</p>
    </div>
  );
}
