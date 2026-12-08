'use client';

import { useEffect, useId, useRef } from 'react';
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
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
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

  // Fokus nie może wypaść poza okno: w trakcie żądania (przyciski wyłączone) trafia na samo okno,
  // a po błędzie wraca na „Anuluj” (WF-12.1).
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (loading) {
      dialog.focus();
    } else if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
      cancelButtonRef.current?.focus();
    }
  }, [open, loading]);

  // Escape i pułapka Tab na poziomie dokumentu — działają także, gdy fokus jest na samym oknie
  // (kliknięcie w tekst) lub na <body> (po wyłączeniu przycisków).
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        if (!loading) {
          event.stopPropagation();
          onCancel();
        }
        return;
      }

      if (event.key !== 'Tab') return;
      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusable = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button')).filter(
        (el) => !el.disabled,
      );
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const outside = !(active instanceof Node) || !dialog.contains(active) || active === dialog;

      if (event.shiftKey && (outside || active === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const isDanger = variant === 'danger';
  const resolvedCancelLabel = cancelLabel ?? t('common.cancel');
  const resolvedConfirmLabel =
    confirmLabel ?? (isDanger ? t('confirm.deleteAction') : t('common.confirm'));
  const describedBy = warning ? `${messageId} ${warningId}` : messageId;

  return (
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (!loading && event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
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
