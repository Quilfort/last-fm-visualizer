import Link from "next/link";
import type { ReactNode } from "react";
import { PeriodSelect } from "@/components/filters/PeriodSelect";
import { Icon } from "@/components/ui/Icon";
import type { PeriodOption } from "@/lib/scrobbles/types";

interface PageHeaderProps {
  /** The page's h1. Leave out when a ChartTopper right below is the h1 (detail pages). */
  title?: string;
  description?: ReactNode;
  /** Leave both out on a view that always covers the whole history; the period filter is hidden then. */
  periodOptions?: PeriodOption[];
  periodValue?: string;
  /** More filters, shown before the period. */
  filters?: ReactNode;
  /** A link back to the overview, shown above the title on detail pages. */
  back?: { href: string; label: string };
}

/** Title of a page plus the period filter, shared by every page. */
export function PageHeader({ title, description, periodOptions, periodValue, filters, back }: PageHeaderProps) {
  return (
    <header className="-mb-4 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && (
          <Link
            href={back.href}
            className="flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-foreground"
          >
            <Icon name="arrowLeft" className="size-4" />
            {back.label}
          </Link>
        )}
        {title && (
          <h1 className="text-4xl leading-none font-black tracking-tight break-words font-stretch-[125%] sm:text-5xl">
            {title}
          </h1>
        )}
        {description && <p className="mt-2 max-w-[70ch] text-muted">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {filters}
        {periodOptions && periodValue && <PeriodSelect options={periodOptions} value={periodValue} />}
      </div>
    </header>
  );
}
