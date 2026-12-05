import type { ComponentProps } from 'react';

interface SelectProps extends ComponentProps<'select'> {
  id: string;
  label: string;
  options: readonly { value: string | number; label: string }[];
  error?: string;
}

export default function Select({
  id, label, options, error, className, 'aria-describedby': describedBy, ...props
}: SelectProps) {
  const errorId = error ? `${id}-error` : undefined;
  const description = [describedBy, errorId].filter(Boolean).join(' ');
  const selectClass = ['form-select', error && 'is-invalid', className].filter(Boolean).join(' ');

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      <select
        {...props}
        id={id}
        className={selectClass}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={description || undefined}
      >
        {options.map(({ value, label: optionLabel }) => (
          <option key={value} value={value}>{optionLabel}</option>
        ))}
      </select>
      {error && <div id={errorId} className="invalid-feedback">{error}</div>}
    </div>
  );
}
