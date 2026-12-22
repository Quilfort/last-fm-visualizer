import { useMemo } from "react";
import { RankingOverview } from "@/components/dashboard/RankingOverview";
import { formatDate, formatNumber } from "@/lib/format";
import { forgottenArtists } from "@/lib/scrobbles/stats/loyalty";
import type { Scrobble } from "@/lib/scrobbles/types";
import { artistHref } from "@/lib/url";

interface ForgottenSectionProps {
  /** Every play in the export: this list always covers the whole history. */
  all: Scrobble[];
  page: number;
  /** Current period, only kept in the links. */
  period: string;
}

/** Artists you played a lot and then left behind. */
export function ForgottenSection({ all, page, period }: ForgottenSectionProps) {
  const ranking = useMemo(
    () =>
      forgottenArtists(all).map((artist) => ({
        ...artist,
        sublabel: `#${formatNumber(artist.playsRank)} by plays, last played ${formatDate(artist.lastPlayed)}`,
      })),
    [all],
  );

  return (
    <RankingOverview
      ranking={ranking}
      noun="artists"
      title="Forgotten favourites"
      description="At least 100 plays, but none in the last year of this export."
      emptyMessage="You still play all your favourites."
      page={page}
      basePath="/special"
      wrapSublabel
      show="forgotten"
      period={period}
      hrefFor={(item) => artistHref(item.label, { period })}
    />
  );
}
