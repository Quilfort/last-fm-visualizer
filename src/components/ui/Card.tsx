import type { ReactNode } from "react";

interface CardProps {
  title: string;
  subtitle?: string;
  /** Extra content shown on the right of the header (e.g. a control). */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** A titled panel; the frame for every section of the dashboard. */
export function Card({ title, subtitle, action, className = "", children }: CardProps) {
  return (
    <section className={`rounded-2xl border border-border bg-surface p-5 ${className}`}>
      <header className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
