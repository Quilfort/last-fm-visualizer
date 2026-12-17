import { Card } from "@/components/ui/Card";
import { RankedList } from "@/components/ui/RankedList";
import { formatHour, formatNumber } from "@/lib/format";
import type { TimeSlotRanking } from "@/lib/scrobbles/timeOfDay";
import type { RankedItem } from "@/lib/scrobbles/types";

interface TimeOfDayRankingsProps {
  title: string;
  subtitle?: string;
  rankings: TimeSlotRanking[];
  /** Makes each label a link, e.g. to the artist's page. */
  hrefFor?: (item: RankedItem) => string;
}

/** One ranked list per part of the day, side by side. */
export function TimeOfDayRankings({ title, subtitle, rankings, hrefFor }: TimeOfDayRankingsProps) {
  return (
    <Card title={title} subtitle={subtitle}>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {rankings.map(({ slot, totalPlays, items }) => (
          <div key={slot.id}>
            <h3 className="text-sm font-semibold">{slot.label}</h3>
            <p className="mb-3 text-xs text-muted">
              {formatHour(slot.startHour)}–{formatHour(slot.endHour % 24)} UTC · {formatNumber(totalPlays)} plays
            </p>
            <RankedList items={items} hrefFor={hrefFor} />
          </div>
        ))}
      </div>
    </Card>
  );
}
