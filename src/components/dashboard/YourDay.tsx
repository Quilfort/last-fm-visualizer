import { Card } from "@/components/ui/Card";
import { StatTile } from "@/components/ui/StatTile";
import { ViewAllLink } from "@/components/ui/ViewAllLink";
import { formatHour, formatNumber } from "@/lib/format";
import type { TimeSlotRanking } from "@/lib/scrobbles/timeOfDay";
import { artistHref } from "@/lib/url";

interface YourDayProps {
  rankings: TimeSlotRanking[];
  subtitle?: string;
  viewAllHref: string;
  /** Current period, kept in the links to the artists. */
  period: string;
}

/** The favourite artist of every part of the day: a teaser for the Special page. */
export function YourDay({ rankings, subtitle, viewAllHref, period }: YourDayProps) {
  return (
    <Card title="Your day" subtitle={subtitle} action={<ViewAllLink href={viewAllHref} label="More" />}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rankings.map(({ slot, items: [top] }) => (
          <StatTile
            key={slot.id}
            variant="text"
            label={`${slot.label} · ${formatHour(slot.startHour)}–${formatHour(slot.endHour % 24)}`}
            value={top?.label ?? "–"}
            hint={top && `${formatNumber(top.count)} plays`}
            href={top && artistHref(top.label, { period })}
          />
        ))}
      </div>
    </Card>
  );
}
