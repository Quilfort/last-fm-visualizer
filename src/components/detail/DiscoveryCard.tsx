import { Card } from "@/components/ui/Card";
import { StatTile } from "@/components/ui/StatTile";
import { formatDate, formatDays } from "@/lib/format";
import type { Scrobble } from "@/lib/scrobbles/types";

interface DiscoveryCardProps {
  first: Scrobble | null;
  last: Scrobble | null;
  daysSinceLast: number | null;
}

function lastHeard(days: number | null): string {
  if (days === null) return "–";
  return days === 0 ? "Today" : `${formatDays(days)} ago`;
}

/** When you first and last listened. Always all time. */
export function DiscoveryCard({ first, last, daysSinceLast }: DiscoveryCardProps) {
  return (
    <Card title="Discovery & recent" subtitle="All time, whatever the period filter">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile
          variant="text"
          label="First play"
          value={formatDate(first?.playedAt ?? null)}
          hint={first ? `with ${first.track}` : undefined}
        />
        <StatTile
          variant="text"
          label="Last play"
          value={formatDate(last?.playedAt ?? null)}
          hint={last ? `with ${last.track}` : undefined}
        />
        <StatTile
          variant="text"
          label="Last heard"
          value={lastHeard(daysSinceLast)}
          hint="Counted from the newest play in your export"
        />
      </div>
    </Card>
  );
}
