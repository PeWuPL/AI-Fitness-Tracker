'use client';

import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { t } from '@/i18n';
import styles from './confirm-dialog.module.css';

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  /** Dodatkowe ostrzeżenie o skutkach (np. usunięcie obserwacji przy usuwaniu formy — WF-8.3). */
  warning?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** 'danger' (czerwony obrys wg MK-0.4) lub 'primary' (akcent turkusowy). */
  variant?: 'danger' | 'primary';
  /** Blokuje zamknięcie i przyciski w trakcie wykonywania żądania API. */
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Modal potwierdzenia operacji/usuwania (SRS: WF-6.9, WF-8.3, UI-12.1.3; DESIGN: MK-0.4, MK-9.6).
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  warning,
  confirmLabel,
  cancelLabel,
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const messageId = useId();
  const warningId = useId();
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    // Zapamiętujemy element wywołujący, by oddać mu fokus po zamknięciu okna (WF-12.1).
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Domyślny fokus na „Anuluj” chroni przed przypadkowym potwierdzeniem usunięcia Enterem.
    cancelButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
    };
  }, [open]);

  if (!open) return null;

  const isDanger = variant === 'danger';
  const resolvedCancelLabel = cancelLabel ?? t('common.cancel');
  const resolvedConfirmLabel =
    confirmLabel ?? (isDanger ? t('confirm.deleteAction') : t('common.confirm'));
  const describedBy = warning ? `${messageId} ${warningId}` : messageId;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      if (!loading) {
        event.stopPropagation();
        onCancel();
      }
      return;
    }

    // Prosta pułapka fokusu między przyciskami dialogu (WF-12.1).
    if (event.key === 'Tab') {
      const cancelEl = cancelButtonRef.current;
      const confirmEl = confirmButtonRef.current;
      if (!cancelEl || !confirmEl || confirmEl.disabled) {
        event.preventDefault();
        cancelEl?.focus();
        return;
      }

      if (event.shiftKey && document.activeElement === cancelEl) {
        event.preventDefault();
        confirmEl.focus();
      } else if (!event.shiftKey && document.activeElement === confirmEl) {
        event.preventDefault();
        cancelEl.focus();
      }
    }
  }

  return (
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (!loading && event.target === event.currentTarget) {
          onCancel();
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        role={isDanger ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        className={styles.dialog}
      >
        <h2 id={titleId} className="h5 fw-bold mb-2">
          {title}
        </h2>
        <p id={messageId} className="text-secondary mb-3">
          {message}
        </p>

        {warning && (
          <div id={warningId} className={styles.warningBox}>
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.warningIcon}
              aria-hidden="true"
            >
              <path d="M12 3 2.5 19.5h19L12 3Z" />
              <path d="M12 9.5v4.5" />
              <circle cx="12" cy="16.75" r="0.75" fill="currentColor" stroke="none" />
            </svg>
            <span>{warning}</span>
          </div>
        )}

        <div className="d-flex gap-2">
          <button
            ref={cancelButtonRef}
            type="button"
            className={`btn btn-outline-secondary flex-fill ${styles.actionButton}`}
            onClick={onCancel}
            disabled={loading}
          >
            {resolvedCancelLabel}
          </button>
          <button
            ref={confirmButtonRef}
            type="button"
            className={`btn ${
              isDanger ? 'btn-outline-danger' : 'btn-primary'
            } flex-fill ${styles.actionButton}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? t('common.processing') : resolvedConfirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
