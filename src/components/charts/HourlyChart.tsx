"use client";

import { formatHour } from "@/lib/format";
import type { HourBucket } from "@/lib/scrobbles/types";
import { CountBarChart } from "./CountBarChart";

interface HourlyChartProps {
  data: HourBucket[];
  height?: number;
}

/** Bar chart of plays per hour of the day (UTC). */
export function HourlyChart({ data, height }: HourlyChartProps) {
  const bars = data.map(({ hour, count }) => ({
    label: String(hour).padStart(2, "0"),
    count,
    tooltip: `${formatHour(hour)} – ${formatHour((hour + 1) % 24)} UTC`,
  }));
  return <CountBarChart data={bars} height={height} labelInterval={1} />;
}
