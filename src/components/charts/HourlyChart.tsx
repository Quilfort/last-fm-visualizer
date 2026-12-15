"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatHour, formatNumber } from "@/lib/format";
import type { HourBucket } from "@/lib/scrobbles/types";

interface HourlyChartProps {
  data: HourBucket[];
  height?: number;
}

/** Bar chart of plays per hour of the day. */
export function HourlyChart({ data, height = 260 }: HourlyChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap={2}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="hour"
            tickFormatter={(hour: number) => String(hour).padStart(2, "0")}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
            interval={1}
          />
          <YAxis
            tickFormatter={formatNumber}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip
            cursor={{ fill: "var(--track)" }}
            labelFormatter={(hour) => `${formatHour(Number(hour))} – ${formatHour((Number(hour) + 1) % 24)} UTC`}
            formatter={(value) => [formatNumber(Number(value)), "Plays"]}
            contentStyle={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              color: "var(--foreground)",
              fontSize: 13,
            }}
            labelStyle={{ color: "var(--muted)" }}
            itemStyle={{ color: "var(--foreground)" }}
          />
          <Bar dataKey="count" fill="var(--accent)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
