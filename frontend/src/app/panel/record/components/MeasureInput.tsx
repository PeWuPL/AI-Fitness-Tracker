type MeasureInputProps = {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  hint: string;
  inputMode?: 'numeric' | 'decimal' | 'text';
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
};

export default function MeasureInput({
  id,
  name,
  label,
  placeholder,
  hint,
  inputMode,
  value,
  error,
  disabled,
  onChange,
}: MeasureInputProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className="col-12 col-sm-6">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="text"
        inputMode={inputMode}
        placeholder={placeholder}
        className={`form-control${error ? ' is-invalid' : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : hintId}
        disabled={disabled}
      />
      {error ? (
        <div id={errorId} className="invalid-feedback">
          {error}
        </div>
      ) : (
        <div id={hintId} className="form-text">
          {hint}
        </div>
      )}
    </div>
  );
}
