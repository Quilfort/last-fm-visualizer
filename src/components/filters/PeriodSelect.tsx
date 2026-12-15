"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import type { PeriodOption } from "@/lib/scrobbles/types";

interface PeriodSelectProps {
  options: PeriodOption[];
  value: string;
}

/** Dropdown that stores the chosen period in the `?period=` search param. */
export function PeriodSelect({ options, value }: PeriodSelectProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function handleChange(next: string) {
    const query = next === "all" ? "" : `?period=${encodeURIComponent(next)}`;
    startTransition(() => router.replace(`${pathname}${query}`, { scroll: false }));
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">Period</span>
      <select
        value={value}
        onChange={(event) => handleChange(event.target.value)}
        disabled={isPending}
        className="rounded-lg border border-border bg-surface px-3 py-1.5 font-medium disabled:opacity-60"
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
