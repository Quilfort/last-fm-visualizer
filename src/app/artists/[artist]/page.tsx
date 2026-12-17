import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopListCard } from "@/components/dashboard/TopListCard";
import { DiscoveryCard } from "@/components/detail/DiscoveryCard";
import { FullListCard } from "@/components/detail/FullListCard";
import { ListeningPatternCard } from "@/components/detail/ListeningPatternCard";
import { RecordsCard } from "@/components/detail/RecordsCard";
import { YearsCard } from "@/components/detail/YearsCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ChartTopper } from "@/components/ui/ChartTopper";
import { RankedList } from "@/components/ui/RankedList";
import { StatTile } from "@/components/ui/StatTile";
import { formatNumber, formatPercent } from "@/lib/format";
import { parsePage } from "@/lib/pagination";
import { getArtistData } from "@/lib/scrobbles/detailData";
import { countByHour } from "@/lib/scrobbles/stats/byHour";
import { detailStats } from "@/lib/scrobbles/stats/detail";
import { keyOf } from "@/lib/scrobbles/stats/rank";
import { topAlbums, topArtists, topTracks } from "@/lib/scrobbles/stats/top";
import { albumHref, artistHref, buildHref, parseList } from "@/lib/url";

const TOP_SONGS = 10;

export async function generateMetadata({ params }: PageProps<"/artists/[artist]">): Promise<Metadata> {
  const data = await getArtistData((await params).artist);
  return { title: data?.subjectAll[0].artist ?? "Artist not found" };
}

export default async function ArtistPage({ params, searchParams }: PageProps<"/artists/[artist]">) {
  const query = await searchParams;
  const data = await getArtistData((await params).artist, query);
  if (!data) notFound();

  const { all, scrobbles: allInPeriod, subjectAll, subjectInPeriod, periodValue: period } = data;
  // Plays are newest first, so this is the latest spelling, as in the rankings.
  const name = subjectAll[0].artist;
  const stats = detailStats({ all, allInPeriod, subjectAll, subjectInPeriod, key: keyOf(name), rank: topArtists });

  // The artist is the same on every row, so the sublabel adds nothing here.
  const songs = topTracks(subjectInPeriod).map((song) => ({ ...song, sublabel: undefined }));
  const albums = topAlbums(subjectInPeriod);
  const albumLink = (artist: string, album: string) => albumHref(artist, album, { period });

  return (
    <>
      <PageHeader
        periodOptions={data.periodOptions}
        periodValue={period}
        back={{ href: buildHref("/artists", { period }), label: "All artists" }}
      />

      {stats.allTime && (
        <ChartTopper
          as="h1"
          rank={stats.allTime.rank}
          caption={`All-time rank among your artists`}
          name={name}
          band={`${formatNumber(stats.allTime.count)} plays since your first scrobble`}
        />
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
        {period !== "all" && (
          <StatTile
            label={`Rank ${data.periodPhrase}`}
            value={stats.inPeriod ? `#${formatNumber(stats.inPeriod.rank)}` : "–"}
          />
        )}
        <StatTile label="Plays" value={formatNumber(subjectInPeriod.length)} hint={data.periodLabel} />
        <StatTile label="Share of your plays" value={formatPercent(stats.share)} hint={data.periodLabel} />
        <StatTile label="Songs" value={formatNumber(songs.length)} />
        <StatTile label="Albums" value={formatNumber(albums.length)} />
      </div>

      <DiscoveryCard first={stats.first} last={stats.last} daysSinceLast={stats.daysSinceLast} />

      <YearsCard
        years={stats.years}
        bestYear={stats.bestYear}
        bestMonth={stats.bestMonth}
        yearRanks={stats.yearRanks}
        noun="artists"
      />

      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-2">
        <TopListCard title="Top songs" subtitle={`Most played ${data.periodPhrase}`} items={songs.slice(0, TOP_SONGS)} />
        <Card title="Albums" subtitle={`${formatNumber(albums.length)} albums ${data.periodPhrase}`}>
          {/* Big artists have dozens of albums and singles: scroll instead of stretching the page. */}
          <div className="-mr-2 max-h-[28rem] overflow-y-auto pr-2">
            <RankedList
              items={albums.map((album) => ({ ...album, sublabel: undefined }))}
              hrefFor={(album) => albumLink(name, album.label)}
            />
          </div>
        </Card>
      </div>

      <ListeningPatternCard
        hours={countByHour(subjectInPeriod)}
        weekdays={stats.weekdays}
        favouriteSlot={stats.favouriteSlot}
      />

      <RecordsCard busiestDay={stats.busiestDay} longestStreak={stats.longestStreak} />

      <FullListCard
        list={parseList(query.list)}
        page={parsePage(query.page)}
        songs={songs}
        history={subjectInPeriod}
        hrefFor={(list, page) => artistHref(name, { period, list, page })}
        albumHrefFor={(play) => albumLink(play.artist, play.album)}
      />
    </>
  );
}
