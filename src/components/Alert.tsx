import type { ReactNode } from 'react';

interface AlertProps {
  children: ReactNode;
  variant?: 'danger' | 'success' | 'warning' | 'info';
}

export default function Alert({ children, variant = 'danger' }: AlertProps) {
  return (
    <div className={`alert alert-${variant}`} role={variant === 'danger' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
