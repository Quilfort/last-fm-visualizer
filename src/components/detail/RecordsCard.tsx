import { Card } from "@/components/ui/Card";
import { StatTile } from "@/components/ui/StatTile";
import { formatDate, formatDays, formatNumber } from "@/lib/format";
import type { DayCount, Streak } from "@/lib/scrobbles/stats/detail";

interface RecordsCardProps {
  busiestDay: DayCount | null;
  longestStreak: Streak | null;
}

function streakHint(streak: Streak): string {
  return streak.days === 1
    ? formatDate(streak.start)
    : `${formatDate(streak.start)} – ${formatDate(streak.end)}`;
}

/** The busiest day and the longest run of days in a row. Follows the period. */
export function RecordsCard({ busiestDay, longestStreak }: RecordsCardProps) {
  return (
    <Card title="Records" subtitle="Days in UTC">
      <div className="grid gap-4 sm:grid-cols-2">
        <StatTile
          label="Most plays in one day"
          value={busiestDay ? formatNumber(busiestDay.count) : "–"}
          hint={busiestDay ? formatDate(busiestDay.date) : undefined}
        />
        <StatTile
          label="Longest streak"
          value={longestStreak ? formatDays(longestStreak.days) : "–"}
          hint={longestStreak ? `In a row: ${streakHint(longestStreak)}` : undefined}
        />
      </div>
    </Card>
  );
}
