'use client';

import { type ReactNode, useState } from 'react';
import { t } from '@/i18n';
import EyeIcon from './EyeIcon';

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  error?: string;
  hintId?: string;
  disabled: boolean;
  onChange: (value: string) => void;
  children?: ReactNode;
};

export default function PasswordField({
  id,
  name,
  label,
  value,
  error,
  hintId,
  disabled,
  onChange,
  children,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;
  const describedBy =
    [error ? errorId : null, hintId ?? null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <div className="input-group">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete="new-password"
          required
          className={`form-control${error ? ' is-invalid' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          disabled={disabled}
        />
        <button
          type="button"
          className="btn btn-outline-secondary d-inline-flex align-items-center"
          style={{ borderColor: 'var(--bs-border-color)' }}
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
          aria-pressed={visible}
          disabled={disabled}
        >
          <EyeIcon visible={visible} />
        </button>
      </div>
      {error && (
        <div id={errorId} className="invalid-feedback d-block">
          {error}
        </div>
      )}
      {children}
    </div>
  );
}
