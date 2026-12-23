"use client";

import { DataStatus } from "@/components/data/DataStatus";
import { useGenres } from "@/components/data/GenresProvider";
import { usePeriodView } from "@/components/data/usePeriodView";
import { Highlights } from "@/components/dashboard/Highlights";
import { SummaryTiles } from "@/components/dashboard/SummaryTiles";
import { TopListCard } from "@/components/dashboard/TopListCard";
import { YourDay } from "@/components/dashboard/YourDay";
import { PageHeader } from "@/components/layout/PageHeader";
import { ChartTopper } from "@/components/ui/ChartTopper";
import { formatNumber } from "@/lib/format";
import { countByHour, peakHour } from "@/lib/scrobbles/stats/byHour";
import { topGenres } from "@/lib/scrobbles/stats/genres";
import { summarize } from "@/lib/scrobbles/stats/summary";
import { topAlbums, topArtists, topTracks } from "@/lib/scrobbles/stats/top";
import { topArtistsByTimeOfDay } from "@/lib/scrobbles/timeOfDay";
import { albumHref, artistHref, buildHref } from "@/lib/url";

const PREVIEW_SIZE = 5;

export function HomeView() {
  const view = usePeriodView();
  const genres = useGenres();
  if (!view) return <DataStatus />;
  const { data } = view;
  const { scrobbles, periodValue: period, periodPhrase } = data;

  const artists = topArtists(scrobbles, PREVIEW_SIZE);
  const songs = topTracks(scrobbles, PREVIEW_SIZE);
  const albums = topAlbums(scrobbles, PREVIEW_SIZE);
  const [topArtist] = artists;
  const [topGenre = null] = genres.status === "ready" ? topGenres(scrobbles, genres.index.genreOf, 1) : [];

  return (
    <>
      <PageHeader
        title="Highlights"
        description={`What you listened to most, ${periodPhrase}.`}
        periodOptions={data.periodOptions}
        periodValue={period}
      />

      {topArtist ? (
        <ChartTopper
          rank={1}
          caption={`Most played artist, ${periodPhrase}`}
          name={topArtist.label}
          href={artistHref(topArtist.label, { period })}
          band={`${formatNumber(topArtist.count)} plays`}
        />
      ) : (
        <p className="text-lg text-muted">No plays in this period. Pick another period to see your stats.</p>
      )}

      <SummaryTiles summary={summarize(scrobbles)} />

      <Highlights
        topSong={songs[0]}
        topAlbum={albums[0]}
        topGenre={topGenre}
        peakHour={peakHour(countByHour(scrobbles))}
        period={period}
      />

      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-3">
        <TopListCard
          title="Top artists"
          items={artists}
          viewAllHref={buildHref("/artists", { period })}
          hrefFor={(item) => artistHref(item.label, { period })}
        />
        <TopListCard
          title="Top songs"
          items={songs}
          viewAllHref={buildHref("/songs", { period })}
          hrefFor={(item) => artistHref(item.sublabel ?? "", { period })}
        />
        <TopListCard
          title="Top albums"
          items={albums}
          viewAllHref={buildHref("/albums", { period })}
          hrefFor={(item) => albumHref(item.sublabel ?? "", item.label, { period })}
        />
      </div>

      <YourDay
        rankings={topArtistsByTimeOfDay(scrobbles, 1)}
        subtitle="Your favourite artist for every part of the day (UTC)"
        viewAllHref={buildHref("/special", { period })}
        period={period}
      />
    </>
  );
}
