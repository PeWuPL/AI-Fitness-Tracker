import Link from 'next/link';
import styles from './state-cards.module.css';

export type EmptyStateAction = {
  label: string;
  /** Adres docelowy (renderuje Next.js Link, np. /panel/record dla MK-9.7). */
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
};

export type EmptyStateProps = {
  title: string;
  description?: string;
  /** 'empty' (brak danych), 'search' (brak wyników) lub 'error' (błąd z role="alert"). */
  tone?: 'empty' | 'search' | 'error';
  action?: EmptyStateAction;
  className?: string;
};

function StateIcon({ tone }: { tone: 'empty' | 'search' | 'error' }) {
  // Ikony uzupełniają kolor komunikatu (SRS: WF-12.10 — informacja nie tylko kolorem).
  return (
    <span
      className={`${styles.iconWrap}${tone === 'error' ? ` ${styles.iconWrapError}` : ''}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {tone === 'error' ? (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7.5v5" />
            <circle cx="12" cy="16" r="0.75" fill="currentColor" stroke="none" />
          </>
        ) : tone === 'search' ? (
          <>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </>
        ) : (
          <>
            <rect x="4" y="5" width="16" height="14" rx="2.5" />
            <path d="M8 10h8M8 14h5" />
          </>
        )}
      </svg>
    </span>
  );
}

/**
 * Wspólny komponent pustego stanu i błędu (SRS: WF-4.4, WF-11.5, WF-12.4, WF-12.12; MK-9.3, MK-9.7).
 */
export default function EmptyState({
  title,
  description,
  tone = 'empty',
  action,
  className,
}: EmptyStateProps) {
  const isError = tone === 'error';
  const buttonClass =
    action?.variant === 'secondary' ? 'btn btn-outline-secondary' : 'btn btn-primary';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`card card-body ${styles.stateCard}${isError ? ' border-danger' : ''}${
        className ? ` ${className}` : ''
      }`}
    >
      <StateIcon tone={tone} />
      <div>
        <h2 className="h6 fw-bold mb-1">{title}</h2>
        {description && <p className="text-secondary small mb-0">{description}</p>}
      </div>

      {action &&
        (action.href ? (
          <Link href={action.href} className={`${buttonClass} ${styles.actionControl}`}>
            {action.label}
          </Link>
        ) : (
          <button
            type="button"
            className={`${buttonClass} ${styles.actionControl}`}
            onClick={action.onClick}
          >
            {action.label}
          </button>
        ))}
    </div>
  );
}
