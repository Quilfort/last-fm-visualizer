"use client";

import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { useScrobbles } from "./ScrobblesProvider";

/** What a page shows while the scrobbles load, or why they could not be loaded. */
export function DataStatus() {
  const { state, resetToDemo } = useScrobbles();
  if (state.status !== "error") return <PageSkeleton />;

  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-3xl font-black tracking-tight font-stretch-[125%]">No data to show</h1>
      <p className="max-w-[70ch] text-muted">{state.message}</p>
      <button type="button" onClick={() => void resetToDemo()} className="font-semibold text-accent hover:underline">
        Try again
      </button>
    </div>
  );
}
