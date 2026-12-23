"use client";

import { DataStatus } from "@/components/data/DataStatus";
import { useGenres } from "@/components/data/GenresProvider";
import { usePeriodView } from "@/components/data/usePeriodView";
import { RankingOverview } from "@/components/dashboard/RankingOverview";
import { PageHeader } from "@/components/layout/PageHeader";
import { parsePage } from "@/lib/pagination";
import { topArtists } from "@/lib/scrobbles/stats/top";
import { artistHref } from "@/lib/url";

export function ArtistsView() {
  const view = usePeriodView();
  const genres = useGenres();
  if (!view) return <DataStatus />;
  const { params, data } = view;
  const artists = topArtists(data.scrobbles);
  const ranking =
    genres.status === "ready"
      ? artists.map((artist) => ({ ...artist, sublabel: genres.index.genreOf(artist.label) }))
      : artists;

  return (
    <>
      <PageHeader
        title="Artists"
        description={`Every artist you listened to ${data.periodPhrase}, ranked by plays.`}
        periodOptions={data.periodOptions}
        periodValue={data.periodValue}
      />
      <RankingOverview
        ranking={ranking}
        noun="artists"
        page={parsePage(params.page)}
        basePath="/artists"
        period={data.periodValue}
        hrefFor={(item) => artistHref(item.label, { period: data.periodValue })}
      />
    </>
  );
}
