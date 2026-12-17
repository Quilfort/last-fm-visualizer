import { Highlights } from "@/components/dashboard/Highlights";
import { SummaryTiles } from "@/components/dashboard/SummaryTiles";
import { TopListCard } from "@/components/dashboard/TopListCard";
import { YourDay } from "@/components/dashboard/YourDay";
import { PageHeader } from "@/components/layout/PageHeader";
import { getPeriodData } from "@/lib/scrobbles/pageData";
import { countByHour, peakHour } from "@/lib/scrobbles/stats/byHour";
import { summarize } from "@/lib/scrobbles/stats/summary";
import { topAlbums, topArtists, topTracks } from "@/lib/scrobbles/stats/top";
import { topArtistsByTimeOfDay } from "@/lib/scrobbles/timeOfDay";
import { albumHref, artistHref, buildHref } from "@/lib/url";

const PREVIEW_SIZE = 5;

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const data = await getPeriodData(await searchParams);
  const { scrobbles, periodValue: period, periodLabel } = data;

  const artists = topArtists(scrobbles, PREVIEW_SIZE);
  const songs = topTracks(scrobbles, PREVIEW_SIZE);
  const albums = topAlbums(scrobbles, PREVIEW_SIZE);

  return (
    <>
      <PageHeader
        title="Highlights"
        description={`What you listened to most · ${periodLabel}`}
        periodOptions={data.periodOptions}
        periodValue={period}
      />

      <SummaryTiles summary={summarize(scrobbles)} />

      <Highlights
        topArtist={artists[0]}
        topSong={songs[0]}
        topAlbum={albums[0]}
        peakHour={peakHour(countByHour(scrobbles))}
        period={period}
      />

      <div className="grid gap-6 lg:grid-cols-3">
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
