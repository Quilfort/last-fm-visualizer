import { StatTile } from "@/components/ui/StatTile";
import { formatHour, formatNumber } from "@/lib/format";
import type { HourBucket, RankedItem } from "@/lib/scrobbles/types";
import { albumHref, buildHref } from "@/lib/url";

interface HighlightsProps {
  topSong?: RankedItem;
  topAlbum?: RankedItem;
  /** Null while the genres load, or when nothing in the period has one. */
  topGenre: RankedItem | null;
  peakHour: HourBucket | null;
  /** Current period, kept in the links. */
  period: string;
}

function plays(item: RankedItem): string {
  return `${formatNumber(item.count)} plays`;
}

/** The #1 song, album and genre and the busiest hour, next to the #1 artist above them. */
export function Highlights({ topSong, topAlbum, topGenre, peakHour, period }: HighlightsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile
        variant="text"
        label="Most played song"
        value={topSong?.label ?? "–"}
        hint={topSong && `${topSong.sublabel}, ${plays(topSong)}`}
        href={buildHref("/songs", { period })}
      />
      <StatTile
        variant="text"
        label="Most played album"
        value={topAlbum?.label ?? "–"}
        hint={topAlbum && `${topAlbum.sublabel}, ${plays(topAlbum)}`}
        href={
          topAlbum?.sublabel ? albumHref(topAlbum.sublabel, topAlbum.label, { period }) : buildHref("/albums", { period })
        }
      />
      <StatTile
        variant="text"
        label="Top genre"
        value={topGenre?.label ?? "–"}
        hint={topGenre ? plays(topGenre) : undefined}
        href={buildHref("/genres", { period })}
      />
      <StatTile
        variant="text"
        label="Busiest hour"
        value={peakHour ? `${formatHour(peakHour.hour)} UTC` : "–"}
        hint={peakHour ? `${formatNumber(peakHour.count)} plays in that hour` : undefined}
        href={buildHref("/special", { period })}
      />
    </div>
  );
}
