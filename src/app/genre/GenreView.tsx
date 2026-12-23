"use client";

import { TopListCard } from "@/components/dashboard/TopListCard";
import { DocumentTitle } from "@/components/data/DocumentTitle";
import { useGenres } from "@/components/data/GenresProvider";
import { usePeriodView } from "@/components/data/usePeriodView";
import { DiscoveryCard } from "@/components/detail/DiscoveryCard";
import { NotPlayed } from "@/components/detail/NotPlayed";
import { YearsCard } from "@/components/detail/YearsCard";
import { GenreCredit } from "@/components/genres/GenreCredit";
import { GenresStatus } from "@/components/genres/GenresStatus";
import { PageHeader } from "@/components/layout/PageHeader";
import { ChartTopper } from "@/components/ui/ChartTopper";
import { StatTile } from "@/components/ui/StatTile";
import { formatNumber, formatPercent } from "@/lib/format";
import { parseGenre, UNKNOWN } from "@/lib/genres/groups";
import { detailStats } from "@/lib/scrobbles/stats/detail";
import { countArtists, filterByGenre, topGenres } from "@/lib/scrobbles/stats/genres";
import { topAlbums, topArtists, topTracks } from "@/lib/scrobbles/stats/top";
import { albumHref, artistHref, buildHref, firstParam } from "@/lib/url";

const TOP = 10;

export function GenreView() {
  const view = usePeriodView();
  const genres = useGenres();
  if (!view || genres.status !== "ready") return <GenresStatus />;

  const { all, data, params } = view;
  const { periodValue: period } = data;
  const genre = parseGenre(firstParam(params.name));
  if (!genre) return <NotPlayed kind="genre" name={firstParam(params.name)} period={period} />;

  const { genreOf } = genres.index;
  const known = genre !== UNKNOWN;
  const title = known ? genre : "Unknown genre";
  const inPeriod = filterByGenre(data.scrobbles, genreOf, genre);
  const stats = detailStats({
    all,
    allInPeriod: data.scrobbles,
    subjectAll: filterByGenre(all, genreOf, genre),
    subjectInPeriod: inPeriod,
    key: genre,
    rank: (plays) => topGenres(plays, genreOf),
  });
  const artistLink = (artist: string) => artistHref(artist, { period });

  return (
    <>
      <DocumentTitle title={title} />
      <PageHeader
        title={stats.allTime ? undefined : title}
        description={
          known ? undefined : "Artists that MusicBrainz has no genre for, or that share their name with another artist."
        }
        periodOptions={data.periodOptions}
        periodValue={period}
        back={{ href: buildHref("/genres", { period }), label: "All genres" }}
      />

      {stats.allTime && (
        <ChartTopper
          as="h1"
          rank={stats.allTime.rank}
          caption="All-time rank among your genres"
          name={title}
          band={`${formatNumber(stats.allTime.count)} plays since your first scrobble`}
        />
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
        {period !== "all" && known && (
          <StatTile
            label={`Rank ${data.periodPhrase}`}
            value={stats.inPeriod ? `#${formatNumber(stats.inPeriod.rank)}` : "–"}
          />
        )}
        <StatTile label="Plays" value={formatNumber(inPeriod.length)} hint={data.periodLabel} />
        <StatTile label="Share of your plays" value={formatPercent(stats.share)} hint={data.periodLabel} />
        <StatTile label="Artists" value={formatNumber(countArtists(inPeriod))} hint={data.periodLabel} />
      </div>

      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-3">
        <TopListCard title="Top artists" items={topArtists(inPeriod, TOP)} hrefFor={(item) => artistLink(item.label)} />
        <TopListCard
          title="Top songs"
          items={topTracks(inPeriod, TOP)}
          hrefFor={(item) => artistLink(item.sublabel ?? "")}
        />
        <TopListCard
          title="Top albums"
          items={topAlbums(inPeriod, TOP)}
          hrefFor={(item) => albumHref(item.sublabel ?? "", item.label, { period })}
        />
      </div>

      <YearsCard
        years={stats.years}
        bestYear={stats.bestYear}
        bestMonth={stats.bestMonth}
        yearRanks={known ? stats.yearRanks : []}
        noun="genres"
      />

      <DiscoveryCard first={stats.first} last={stats.last} daysSinceLast={stats.daysSinceLast} />

      <GenreCredit />
    </>
  );
}
