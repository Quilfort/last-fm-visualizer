import { StatTile } from "@/components/ui/StatTile";
import { formatDate, formatNumber } from "@/lib/format";
import type { ListeningSummary } from "@/lib/scrobbles/types";

export function SummaryTiles({ summary }: { summary: ListeningSummary }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatTile label="Scrobbles" value={formatNumber(summary.totalScrobbles)} />
      <StatTile label="Artists" value={formatNumber(summary.uniqueArtists)} />
      <StatTile label="Tracks" value={formatNumber(summary.uniqueTracks)} />
      <StatTile
        label="First scrobble"
        value={formatDate(summary.firstScrobble)}
        hint={summary.lastScrobble ? `Last: ${formatDate(summary.lastScrobble)}` : undefined}
      />
    </div>
  );
}
