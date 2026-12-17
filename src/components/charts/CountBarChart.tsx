"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatNumber } from "@/lib/format";

export interface BarDatum {
  /** Text under the bar, e.g. "07" or "2019". */
  label: string;
  count: number;
  /** Heading of the tooltip; defaults to the label. */
  tooltip?: string;
}

interface CountBarChartProps {
  data: BarDatum[];
  height?: number;
  /** Show every (n+1)th axis label; 0 shows them all. */
  labelInterval?: number | "preserveStartEnd";
}

/** Bar chart of play counts per category (hour, year, weekday...). */
export function CountBarChart({ data, height = 260, labelInterval = 0 }: CountBarChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap={2}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="label"
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
            interval={labelInterval}
          />
          <YAxis
            tickFormatter={formatNumber}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={56}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: "var(--track)" }}
            labelFormatter={(label, payload) => (payload?.[0]?.payload as BarDatum | undefined)?.tooltip ?? label}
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
