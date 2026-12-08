type TextFieldProps = {
  id: string;
  name: string;
  type?: 'text' | 'email';
  label: string;
  value: string;
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
  required?: boolean;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
};

export default function TextField({
  id,
  name,
  type = 'text',
  label,
  value,
  placeholder,
  autoComplete,
  maxLength,
  required,
  error,
  disabled,
  onChange,
}: TextFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        maxLength={maxLength}
        required={required}
        placeholder={placeholder}
        className={`form-control${error ? ' is-invalid' : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        disabled={disabled}
      />
      {error && (
        <div id={errorId} className="invalid-feedback">
          {error}
        </div>
      )}
    </div>
  );
}
