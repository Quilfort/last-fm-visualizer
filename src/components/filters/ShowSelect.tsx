"use client";

import type { Show } from "@/lib/url";
import { SelectField } from "./SelectField";
import { useParamSetter } from "./useParamSetter";

const OPTIONS: readonly { value: Show; label: string }[] = [
  { value: "time", label: "Time of day" },
  { value: "consistency", label: "Consistency" },
  { value: "forgotten", label: "Forgotten favourites" },
  { value: "records", label: "Records" },
];

/** Dropdown that stores the view of the Special page in the `?show=` search param. */
export function ShowSelect({ value }: { value: Show }) {
  const { set, pending } = useParamSetter("show");
  return (
    <SelectField
      label="Show"
      options={OPTIONS}
      value={value}
      onChange={(next) => set(next === "time" ? null : next)}
      pending={pending}
    />
  );
}
