'use client';

import { useState } from 'react';
import { t } from '@/i18n';
import EyeIcon from './EyeIcon';

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
};

export default function PasswordField({
  id,
  name,
  label,
  value,
  error,
  disabled,
  onChange,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;

  return (
    <div className="mb-4">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <div className="input-group">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete="current-password"
          required
          className={`form-control${error ? ' is-invalid' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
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
    </div>
  );
}
