import { CountBarChart } from "@/components/charts/CountBarChart";
import { HourlyChart } from "@/components/charts/HourlyChart";
import { Card } from "@/components/ui/Card";
import { formatHour, formatPercent } from "@/lib/format";
import type { FavouriteSlot, WeekdayCount } from "@/lib/scrobbles/stats/detail";
import type { HourBucket } from "@/lib/scrobbles/types";

interface ListeningPatternCardProps {
  hours: HourBucket[];
  weekdays: WeekdayCount[];
  favouriteSlot: FavouriteSlot | null;
}

/** Plays per hour and per weekday, and the favourite part of the day. Follows the period. */
export function ListeningPatternCard({ hours, weekdays, favouriteSlot }: ListeningPatternCardProps) {
  const subtitle = favouriteSlot
    ? `Mostly in the ${favouriteSlot.slot.label.toLowerCase()} (${formatHour(favouriteSlot.slot.startHour)}–${formatHour(
        favouriteSlot.slot.endHour % 24,
      )} UTC): ${formatPercent(favouriteSlot.share)} of the plays`
    : "No dated plays in this period";

  return (
    <Card title="When you listen" subtitle={subtitle}>
      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div>
          <h3 className="mb-2 text-lg font-bold font-stretch-[112%]">Per hour (UTC)</h3>
          <HourlyChart data={hours} height={200} />
        </div>
        <div>
          <h3 className="mb-2 text-lg font-bold font-stretch-[112%]">Per weekday</h3>
          <CountBarChart data={weekdays.map(({ label, count }) => ({ label, count }))} height={200} />
        </div>
      </div>
    </Card>
  );
}
