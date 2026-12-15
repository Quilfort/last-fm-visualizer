import { PeriodSelect } from "@/components/filters/PeriodSelect";
import type { PeriodOption } from "@/lib/scrobbles/types";

interface PageHeaderProps {
  title: string;
  description?: string;
  periodOptions: PeriodOption[];
  periodValue: string;
}

/** Title of a page plus the period filter, shared by every page. */
export function PageHeader({ title, description, periodOptions, periodValue }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      <PeriodSelect options={periodOptions} value={periodValue} />
    </header>
  );
}
