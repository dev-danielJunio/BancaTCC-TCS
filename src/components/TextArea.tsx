import type { ComponentProps } from 'react';

interface TextAreaProps extends ComponentProps<'textarea'> {
  id: string;
  label: string;
  error?: string;
}

export default function TextArea({ id, label, error, ...props }: TextAreaProps) {
  const errorId = error ? id + '-error' : undefined;

  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>{label}</label>
      <textarea
        {...props}
        className={error ? 'form-control is-invalid' : 'form-control'}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
      />
      {error && <div className="invalid-feedback" id={errorId}>{error}</div>}
    </div>
  );
}
