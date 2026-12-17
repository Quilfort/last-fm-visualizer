"use client";

import { MusicLoader } from "@/components/ui/MusicLoader";
import { formatMegabytes } from "@/lib/format";
import { useScrobbles, type LoadingStep } from "./ScrobblesProvider";

function loaderText(step: LoadingStep): { title: string; detail?: string } {
  switch (step.step) {
    case "start":
      return { title: "Loading your listening history" };
    case "download":
      return { title: "Loading the demo data", detail: `${formatMegabytes(step.bytes)} downloaded` };
    case "read":
      return { title: "Loading the demo data", detail: "Counting every play…" };
  }
}

/** What a page shows while the scrobbles load, or why they could not be loaded. */
export function DataStatus() {
  const { state, resetToDemo } = useScrobbles();
  if (state.status === "loading") return <MusicLoader {...loaderText(state)} />;
  if (state.status === "ready") return null;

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
