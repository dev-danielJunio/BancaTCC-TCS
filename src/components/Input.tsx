import type { ComponentProps } from 'react';

interface InputProps extends ComponentProps<'input'> {
  label: string;
  id: string;
  error?: string;
}

export default function Input({
  label,
  id,
  error,
  className,
  'aria-describedby': describedBy,
  ...props
}: InputProps) {
  const errorId = error ? `${id}-error` : undefined;
  const description = [describedBy, errorId].filter(Boolean).join(' ');
  const inputClass = ['form-control', error && 'is-invalid', className].filter(Boolean).join(' ');

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      <input
        {...props}
        id={id}
        className={inputClass}
        aria-invalid={error ? true : props['aria-invalid']}
        aria-describedby={description || undefined}
      />
      {error && <div id={errorId} className="invalid-feedback">{error}</div>}
    </div>
  );
}
