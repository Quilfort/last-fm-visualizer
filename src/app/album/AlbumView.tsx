"use client";

import { DataStatus } from "@/components/data/DataStatus";
import { usePeriodView } from "@/components/data/usePeriodView";
import { DocumentTitle } from "@/components/data/DocumentTitle";
import { NotPlayed } from "@/components/detail/NotPlayed";
import Link from "next/link";
import { TopListCard } from "@/components/dashboard/TopListCard";
import { DiscoveryCard } from "@/components/detail/DiscoveryCard";
import { FullListCard } from "@/components/detail/FullListCard";
import { ListeningPatternCard } from "@/components/detail/ListeningPatternCard";
import { RecordsCard } from "@/components/detail/RecordsCard";
import { YearsCard } from "@/components/detail/YearsCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { ChartTopper } from "@/components/ui/ChartTopper";
import { StatTile } from "@/components/ui/StatTile";
import { formatNumber, formatPercent } from "@/lib/format";
import { parsePage } from "@/lib/pagination";
import { albumData } from "@/lib/scrobbles/detailData";
import { countByHour } from "@/lib/scrobbles/stats/byHour";
import { detailStats, filterByArtist } from "@/lib/scrobbles/stats/detail";
import { keyOf } from "@/lib/scrobbles/stats/rank";
import { topAlbums, topTracks } from "@/lib/scrobbles/stats/top";
import { albumHref, artistHref, buildHref, firstParam, parseList } from "@/lib/url";

const TOP_SONGS = 10;

export function AlbumView() {
  const view = usePeriodView();
  const data = view && albumData(view.all, firstParam(view.params.artist), firstParam(view.params.album), view.params);
  if (!view) return <DataStatus />;
  if (!data) return <NotPlayed kind="album" name={firstParam(view.params.album)} period={view.data.periodValue} />;
  const query = view.params;

  const { all, scrobbles: allInPeriod, subjectAll, subjectInPeriod, periodValue: period } = data;
  // Plays are newest first, so these are the latest spellings, as in the rankings.
  const { artist, album } = subjectAll[0];
  const stats = detailStats({ all, allInPeriod, subjectAll, subjectInPeriod, key: keyOf(artist, album), rank: topAlbums });

  const artistInPeriod = filterByArtist(allInPeriod, artist);
  const shareOfArtist = artistInPeriod.length > 0 ? subjectInPeriod.length / artistInPeriod.length : 0;
  // Artist and album are the same on every row, so the sublabel adds nothing here.
  const songs = topTracks(subjectInPeriod).map((song) => ({ ...song, sublabel: undefined }));

  return (
    <>
      <DocumentTitle title={`${album} · ${artist}`} />
      <PageHeader
        periodOptions={data.periodOptions}
        periodValue={period}
        back={{ href: buildHref("/albums", { period }), label: "All albums" }}
      />

      {stats.allTime && (
        <ChartTopper
          as="h1"
          rank={stats.allTime.rank}
          caption={`All-time rank among your albums`}
          name={album}
          byline={
            <>
              by{" "}
              <Link href={artistHref(artist, { period })} className="text-accent hover:underline">
                {artist}
              </Link>
            </>
          }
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
        <StatTile
          label={`Share of ${artist}`}
          value={formatPercent(shareOfArtist)}
          hint={`${formatPercent(stats.share)} of all your plays`}
        />
        <StatTile label="Songs played" value={formatNumber(songs.length)} />
      </div>

      <DiscoveryCard first={stats.first} last={stats.last} daysSinceLast={stats.daysSinceLast} />

      <YearsCard
        years={stats.years}
        bestYear={stats.bestYear}
        bestMonth={stats.bestMonth}
        yearRanks={stats.yearRanks}
        noun="albums"
      />

      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-2">
        <TopListCard title="Top songs" subtitle={`Most played ${data.periodPhrase}`} items={songs.slice(0, TOP_SONGS)} />
        <RecordsCard busiestDay={stats.busiestDay} longestStreak={stats.longestStreak} />
      </div>

      <ListeningPatternCard
        hours={countByHour(subjectInPeriod)}
        weekdays={stats.weekdays}
        favouriteSlot={stats.favouriteSlot}
      />

      <FullListCard
        list={parseList(query.list)}
        page={parsePage(query.page)}
        songs={songs}
        history={subjectInPeriod}
        hrefFor={(list, page) => albumHref(artist, album, { period, list, page })}
      />
    </>
  );
}
