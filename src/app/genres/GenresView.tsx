"use client";

import Link from "next/link";
import { TimeOfDayRankings } from "@/components/dashboard/TimeOfDayRankings";
import { useGenres } from "@/components/data/GenresProvider";
import { usePeriodView } from "@/components/data/usePeriodView";
import { GenreCredit } from "@/components/genres/GenreCredit";
import { GenresPerYear } from "@/components/genres/GenresPerYear";
import { GenresStatus } from "@/components/genres/GenresStatus";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ChartTopper } from "@/components/ui/ChartTopper";
import { RankedList } from "@/components/ui/RankedList";
import { formatNumber, formatShare } from "@/lib/format";
import { UNKNOWN } from "@/lib/genres/groups";
import { filterByGenre, genresPerYear, topGenres, topGenresByTimeOfDay } from "@/lib/scrobbles/stats/genres";
import { genreHref } from "@/lib/url";

export function GenresView() {
  const view = usePeriodView();
  const genres = useGenres();
  if (!view || genres.status !== "ready") return <GenresStatus />;

  const { all, data } = view;
  const { scrobbles, periodValue: period, periodPhrase } = data;
  const { genreOf } = genres.index;
  const total = scrobbles.length;
  const share = (count: number) => formatShare(total > 0 ? count / total : 0);

  const ranking = topGenres(scrobbles, genreOf);
  const unknown = filterByGenre(scrobbles, genreOf, UNKNOWN).length;
  const [top] = ranking;

  return (
    <>
      <PageHeader
        title="Genres"
        description={`What kind of music you listened to, ${periodPhrase}. Every artist counts for one main genre.`}
        periodOptions={data.periodOptions}
        periodValue={period}
      />

      {top && (
        <ChartTopper
          rank={1}
          caption={`Most played genre, ${periodPhrase}`}
          name={top.label}
          href={genreHref(top.label, { period })}
          band={`${share(top.count)} of your plays`}
        />
      )}

      <Card title="All genres" subtitle={`Ranked by plays ${periodPhrase}, with their share of all your plays`}>
        <RankedList
          items={ranking.map((genre) => ({ ...genre, sublabel: `${share(genre.count)} of your plays` }))}
          hrefFor={(genre) => genreHref(genre.label, { period })}
          emptyMessage="No plays with a genre in this period."
        />
        {unknown > 0 && (
          <p className="mt-6 text-sm text-muted">
            <Link href={genreHref(UNKNOWN, { period })} className="font-semibold text-accent hover:underline">
              Unknown
            </Link>
            : {formatNumber(unknown)} plays ({share(unknown)}) by artists without a genre.
          </p>
        )}
      </Card>

      <GenresPerYear data={genresPerYear(all, genreOf)} period={period} />

      <TimeOfDayRankings
        title="Through the day"
        subtitle={`Top genres per part of the day ${periodPhrase} (UTC)`}
        rankings={topGenresByTimeOfDay(scrobbles, genreOf)}
        hrefFor={(genre) => genreHref(genre.label, { period })}
      />

      <GenreCredit />
    </>
  );
}
