'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { t } from '@/i18n';
import styles from './toast.module.css';

export type ToastVariant = 'success' | 'error' | 'info';

export type ToastInput = {
  message: string;
  variant?: ToastVariant;
  title?: string;
  /** Czas automatycznego ukrycia w ms; 0 wyłącza automatyczne zamykanie. */
  durationMs?: number;
};

type ToastItem = {
  id: string;
  message: string;
  variant: ToastVariant;
  title?: string;
};

type ToastContextValue = {
  showToast: (input: ToastInput) => string;
  success: (message: string, title?: string) => string;
  error: (message: string, title?: string) => string;
  info: (message: string, title?: string) => string;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
};

const MAX_TOASTS = 4;
const DEFAULT_DURATION_MS: Record<ToastVariant, number> = {
  success: 4500,
  info: 4500,
  error: 6500,
};

const ToastContext = createContext<ToastContextValue | null>(null);

function ToastIcon({ variant }: { variant: ToastVariant }) {
  const label = t(`toast.variants.${variant}`);
  const colorClass =
    variant === 'success'
      ? styles.iconSuccess
      : variant === 'error'
        ? styles.iconError
        : styles.iconInfo;

  // Ikona + kolor spełnia WF-12.10 (informacja przekazywana nie tylko kolorem).
  return (
    <span className={`${styles.icon} ${colorClass}`} role="img" aria-label={label}>
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {variant === 'success' ? (
          <>
            <circle cx="12" cy="12" r="9.5" />
            <path d="m8.5 12.5 2.5 2.5 4.5-5" />
          </>
        ) : variant === 'error' ? (
          <>
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 7.5v5.5" />
            <circle cx="12" cy="16.25" r="0.75" fill="currentColor" stroke="none" />
          </>
        ) : (
          <>
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 11v5" />
            <circle cx="12" cy="7.75" r="0.75" fill="currentColor" stroke="none" />
          </>
        )}
      </svg>
    </span>
  );
}

/**
 * Globalny dostawca powiadomień toast (SRS: WF-7.4, WF-12.4, WF-12.10, UI-12.1.2).
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const counterRef = useRef(0);

  const clearTimer = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const dismissToast = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    },
    [clearTimer],
  );

  const clearToasts = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current.clear();
    setToasts([]);
  }, []);

  const showToast = useCallback(
    ({ message, variant = 'info', title, durationMs }: ToastInput): string => {
      counterRef.current += 1;
      const id = `toast-${counterRef.current}`;
      const timeout = durationMs ?? DEFAULT_DURATION_MS[variant];

      setToasts((prev) => {
        const next = [...prev, { id, message, variant, title }];
        // Usuwamy najstarsze powiadomienia ponad limit wraz z ich timerami.
        if (next.length > MAX_TOASTS) {
          const evicted = next.slice(0, next.length - MAX_TOASTS);
          evicted.forEach((item) => clearTimer(item.id));
          return next.slice(next.length - MAX_TOASTS);
        }
        return next;
      });

      if (timeout > 0) {
        const timer = setTimeout(() => {
          dismissToast(id);
        }, timeout);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [clearTimer, dismissToast],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (message, title) => showToast({ message, variant: 'success', title }),
      error: (message, title) => showToast({ message, variant: 'error', title }),
      info: (message, title) => showToast({ message, variant: 'info', title }),
      dismissToast,
      clearToasts,
    }),
    [showToast, dismissToast, clearToasts],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <section aria-label={t('toast.regionLabel')} className={styles.viewport}>
        {toasts.map((item) => {
          const variantClass =
            item.variant === 'success'
              ? styles.toastSuccess
              : item.variant === 'error'
                ? styles.toastError
                : styles.toastInfo;
          const isError = item.variant === 'error';

          return (
            <div
              key={item.id}
              role={isError ? 'alert' : 'status'}
              aria-live={isError ? 'assertive' : 'polite'}
              aria-atomic="true"
              className={`${styles.toast} ${variantClass}`}
            >
              <ToastIcon variant={item.variant} />
              <div className={styles.content}>
                {item.title && <div className={styles.title}>{item.title}</div>}
                <p className={styles.message}>{item.message}</p>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                aria-label={t('toast.dismiss')}
                onClick={() => dismissToast(item.id)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6 18 18M18 6 6 18" />
                </svg>
              </button>
            </div>
          );
        })}
      </section>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast musi być wywołany wewnątrz ToastProvider.');
  }
  return ctx;
}
