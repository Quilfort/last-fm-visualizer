import Link from "next/link";
import type { ReactNode } from "react";
import { PeriodSelect } from "@/components/filters/PeriodSelect";
import { Icon } from "@/components/ui/Icon";
import type { PeriodOption } from "@/lib/scrobbles/types";

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  periodOptions: PeriodOption[];
  periodValue: string;
  /** A link back to the overview, shown above the title on detail pages. */
  back?: { href: string; label: string };
}

/** Title of a page plus the period filter, shared by every page. */
export function PageHeader({ title, description, periodOptions, periodValue, back }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && (
          <Link
            href={back.href}
            className="mb-2 flex w-fit items-center gap-1 text-sm text-muted hover:text-foreground"
          >
            <Icon name="arrowLeft" className="size-4" />
            {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-semibold tracking-tight break-words">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      <PeriodSelect options={periodOptions} value={periodValue} />
    </header>
  );
}
