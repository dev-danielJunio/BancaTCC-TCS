import type { ReactNode } from 'react';

interface CardProps {
  title: string;
  children: ReactNode;
}

export default function Card({ title, children }: CardProps) {
  return (
    <section className="card mb-3">
      <div className="card-body">
        <h2 className="h5">{title}</h2>
        {children}
      </div>
    </section>
  );
}
