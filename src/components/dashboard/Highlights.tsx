import { StatTile } from "@/components/ui/StatTile";
import { formatHour, formatNumber } from "@/lib/format";
import type { HourBucket, RankedItem } from "@/lib/scrobbles/types";
import { albumHref, artistHref, buildHref } from "@/lib/url";

interface HighlightsProps {
  topArtist?: RankedItem;
  topSong?: RankedItem;
  topAlbum?: RankedItem;
  peakHour: HourBucket | null;
  /** Current period, kept in the links. */
  period: string;
}

function plays(item: RankedItem): string {
  return `${formatNumber(item.count)} plays`;
}

/** The #1 of every section, each linking to its overview page. */
export function Highlights({ topArtist, topSong, topAlbum, peakHour, period }: HighlightsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile
        variant="text"
        label="#1 artist"
        value={topArtist?.label ?? "–"}
        hint={topArtist && plays(topArtist)}
        href={topArtist ? artistHref(topArtist.label, { period }) : buildHref("/artists", { period })}
      />
      <StatTile
        variant="text"
        label="#1 song"
        value={topSong?.label ?? "–"}
        hint={topSong && `${topSong.sublabel} · ${plays(topSong)}`}
        href={buildHref("/songs", { period })}
      />
      <StatTile
        variant="text"
        label="#1 album"
        value={topAlbum?.label ?? "–"}
        hint={topAlbum && `${topAlbum.sublabel} · ${plays(topAlbum)}`}
        href={
          topAlbum?.sublabel ? albumHref(topAlbum.sublabel, topAlbum.label, { period }) : buildHref("/albums", { period })
        }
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
