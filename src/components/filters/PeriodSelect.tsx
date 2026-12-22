"use client";

import type { PeriodOption } from "@/lib/scrobbles/types";
import { SelectField } from "./SelectField";
import { useParamSetter } from "./useParamSetter";

interface PeriodSelectProps {
  options: PeriodOption[];
  value: string;
}

/** Dropdown that stores the chosen period in the `?period=` search param. */
export function PeriodSelect({ options, value }: PeriodSelectProps) {
  const { set, pending } = useParamSetter("period");
  return (
    <SelectField
      label="Period"
      options={options}
      value={value}
      onChange={(next) => set(next === "all" ? null : next)}
      pending={pending}
    />
  );
}
