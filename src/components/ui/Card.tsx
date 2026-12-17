import type { ReactNode } from "react";

interface CardProps {
  title: string;
  subtitle?: string;
  /** Extra content shown on the right of the header (e.g. a control). */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * A titled section of a page. It sits straight on the paper, without a box:
 * the wide-set heading and the space around it mark where it starts.
 */
export function Card({ title, subtitle, action, className = "", children }: CardProps) {
  return (
    <section className={`min-w-0 ${className}`}>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold tracking-tight font-stretch-[125%]">{title}</h2>
          {subtitle && <p className="mt-0.5 max-w-[70ch] text-sm text-muted">{subtitle}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
