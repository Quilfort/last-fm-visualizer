import Link from "next/link";
import { type ReactNode, useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { StatTile } from "@/components/ui/StatTile";
import { formatDate, formatDays, formatNumber } from "@/lib/format";
import type { PeriodData } from "@/lib/scrobbles/pageData";
import { latestPlay, periodTest } from "@/lib/scrobbles/period";
import { busiestDay, longestStreak } from "@/lib/scrobbles/stats/detail";
import { comebacks, longestRepeat, milestones } from "@/lib/scrobbles/stats/records";
import type { Scrobble } from "@/lib/scrobbles/types";
import { artistHref } from "@/lib/url";

interface RecordsSectionProps {
  /** Every play in the export: milestones and comebacks are worked out over all of it. */
  all: Scrobble[];
  data: PeriodData;
}

/** One line of the milestones or comebacks: a name with a detail under it, and a figure. */
function RecordRow({ figure, title, detail }: { figure: string; title: ReactNode; detail: ReactNode }) {
  return (
    <li className="grid grid-cols-[1fr_auto] items-start gap-x-4 border-b border-border pb-3">
      <div className="min-w-0 text-sm">
        <p className="leading-tight font-semibold break-words">{title}</p>
        <p className="mt-0.5 text-muted">{detail}</p>
      </div>
      <span className="text-2xl leading-none font-bold tabular-nums font-stretch-[62%]">{figure}</span>
    </li>
  );
}

/** Streaks, songs on repeat, milestones and comebacks. Follows the period. */
export function RecordsSection({ all, data }: RecordsSectionProps) {
  const records = useMemo(() => {
    const inPeriod = periodTest(data.period, latestPlay(all));
    return {
      busiest: busiestDay(data.scrobbles),
      streak: longestStreak(data.scrobbles),
      repeat: longestRepeat(data.scrobbles),
      milestones: milestones(all, inPeriod),
      comebacks: comebacks(all, inPeriod),
    };
  }, [all, data]);
  const { busiest, streak, repeat } = records;

  const artistLink = (artist: string) => (
    <Link href={artistHref(artist, { period: data.periodValue })} className="hover:text-accent hover:underline">
      {artist}
    </Link>
  );

  return (
    <>
      <Card title="Records" subtitle="Days in UTC">
        {busiest ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatTile
              label="Most plays in one day"
              value={formatNumber(busiest.count)}
              hint={formatDate(busiest.date)}
            />
            <StatTile
              label="Longest streak"
              value={streak ? formatDays(streak.days) : "–"}
              hint={streak ? `${formatDate(streak.start)} – ${formatDate(streak.end)}` : undefined}
            />
            <StatTile
              label="Song on repeat"
              wrapHint
              value={repeat ? `${formatNumber(repeat.count)} times` : "–"}
              hint={repeat ? `${repeat.track} by ${repeat.artist}, ${formatDate(repeat.start)}` : undefined}
            />
          </div>
        ) : (
          <p className="text-sm text-muted">No dated plays {data.periodPhrase}.</p>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-x-10 gap-y-14 lg:grid-cols-2">
        <Card title="Milestones" subtitle="The song that was playing at your round numbers">
          {records.milestones.length > 0 ? (
            <ol className="flex flex-col gap-3">
              {records.milestones.map(({ number, play }) => (
                <RecordRow
                  key={number}
                  figure={formatNumber(number)}
                  title={play.track}
                  detail={
                    <>
                      {artistLink(play.artist)}, {formatDate(play.playedAt)}
                    </>
                  }
                />
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted">No milestones {data.periodPhrase}.</p>
          )}
        </Card>

        <Card title="Comebacks" subtitle="Artists you returned to after a year or more of silence">
          {records.comebacks.length > 0 ? (
            <ol className="flex flex-col gap-3">
              {records.comebacks.map(({ key, label, days, from, to }) => (
                <RecordRow
                  key={key}
                  figure={formatDays(days)}
                  title={artistLink(label)}
                  detail={`Away from ${formatDate(from)} to ${formatDate(to)}`}
                />
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted">No comebacks {data.periodPhrase}.</p>
          )}
        </Card>
      </div>
    </>
  );
}
