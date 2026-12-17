"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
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

/** Bar chart of play counts per category (hour, year, weekday...). The highest bar is printed in pink. */
export function CountBarChart({ data, height = 260, labelInterval = 0 }: CountBarChartProps) {
  const peak = Math.max(0, ...data.map((d) => d.count));

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap={2}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="2 4" />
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
            cursor={{ fill: "var(--surface)" }}
            labelFormatter={(label, payload) => (payload?.[0]?.payload as BarDatum | undefined)?.tooltip ?? label}
            formatter={(value) => [formatNumber(Number(value)), "Plays"]}
            contentStyle={{
              background: "var(--surface)",
              border: "none",
              borderRadius: 0,
              color: "var(--foreground)",
              fontSize: 13,
            }}
            labelStyle={{ color: "var(--muted)" }}
            itemStyle={{ color: "var(--foreground)" }}
          />
          <Bar dataKey="count" fill="var(--accent)">
            {data.map((d, i) => (
              <Cell key={i} fill={peak > 0 && d.count === peak ? "var(--highlight)" : "var(--accent)"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
