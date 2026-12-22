import { useMemo } from "react";
import { RankingOverview } from "@/components/dashboard/RankingOverview";
import { ChartTopper } from "@/components/ui/ChartTopper";
import { formatDate, formatNumber, formatWholePercent } from "@/lib/format";
import { consistentArtists } from "@/lib/scrobbles/stats/loyalty";
import type { Scrobble } from "@/lib/scrobbles/types";
import { artistHref } from "@/lib/url";

interface ConsistencySectionProps {
  /** Every play in the export: this list always covers the whole history. */
  all: Scrobble[];
  page: number;
  /** Current period, only kept in the links. */
  period: string;
}

/** The artists you keep coming back to, by the share of months in which you played them. */
export function ConsistencySection({ all, page, period }: ConsistencySectionProps) {
  const ranking = useMemo(
    () =>
      consistentArtists(all).map((artist) => ({
        ...artist,
        sublabel: `${artist.activeMonths} of ${artist.knownMonths} months, #${formatNumber(artist.playsRank)} by plays, last played ${formatDate(artist.lastPlayed)}`,
      })),
    [all],
  );
  const top = ranking[0];

  return (
    <>
      {top && page === 1 && (
        <ChartTopper
          rank={1}
          caption="Your most consistent artist"
          name={top.label}
          href={artistHref(top.label, { period })}
          band={`Played in ${top.activeMonths} of ${top.knownMonths} months`}
        />
      )}
      <RankingOverview
        ranking={ranking}
        noun="artists"
        title="Most consistent artists"
        description="The share of months since your first play in which you played the artist. Artists need 100 plays over more than a year."
        emptyMessage="No artist has 100 plays over more than a year yet."
        page={page}
        basePath="/special"
        wrapSublabel
        show="consistency"
        period={period}
        maxCount={1}
        unit="of the months"
        formatCount={formatWholePercent}
        hrefFor={(item) => artistHref(item.label, { period })}
      />
    </>
  );
}
