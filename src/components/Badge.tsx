import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'secondary' | 'primary' | 'success' | 'warning' | 'danger';
}

export default function Badge({ children, variant = 'secondary' }: BadgeProps) {
  return <span className={'badge text-bg-' + variant}>{children}</span>;
}
