"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import type { PeriodOption } from "@/lib/scrobbles/types";
import { hrefWithParam } from "@/lib/url";

interface PeriodSelectProps {
  options: PeriodOption[];
  value: string;
}

/** Dropdown that stores the chosen period in the `?period=` search param. Needs a Suspense boundary. */
export function PeriodSelect({ options, value }: PeriodSelectProps) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function handleChange(next: string) {
    const href = hrefWithParam(pathname, search.toString(), "period", next === "all" ? null : next);
    startTransition(() => router.push(href, { scroll: false }));
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">Period</span>
      <select
        value={value}
        onChange={(event) => handleChange(event.target.value)}
        disabled={isPending}
        className="border-b-4 border-accent bg-surface py-1.5 pr-2 pl-3 font-semibold disabled:opacity-60"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {isPending && <span className="text-xs text-muted">Updating…</span>}
    </label>
  );
}
