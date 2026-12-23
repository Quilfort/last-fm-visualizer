import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { formatNumber, formatShare, formatWholePercent } from "@/lib/format";
import type { GenresPerYear as Data } from "@/lib/scrobbles/stats/genres";
import { genreHref } from "@/lib/url";

/** Percent of blue in the biggest cell; more would make the number on it hard to read. */
const MAX_INK = 50;

interface GenresPerYearProps {
  data: Data;
  /** Current period, kept in the links. */
  period: string;
}

/** Genres down, years across: the more blue ink, the bigger the genre was that year. Always all time. */
export function GenresPerYear({ data: { years, rows }, period }: GenresPerYearProps) {
  const biggest = Math.max(0, ...rows.flatMap((row) => row.cells.map((cell) => cell.share)));

  return (
    <Card
      title="Through the years"
      subtitle="Share of each year's plays, all time, whatever the period filter. More blue is a bigger share; the #1 of the year is pink."
    >
      {years.length === 0 || rows.length === 0 ? (
        <p className="text-sm text-muted">No dated plays with a genre.</p>
      ) : (
        <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Genres per year">
          <table className="w-full min-w-[52rem] border-separate border-spacing-0.5 text-sm tabular-nums">
            <thead>
              <tr>
                <td className="sticky left-0 z-10 bg-background" />
                {years.map((year) => (
                  <th key={year} scope="col" className="pb-1 font-normal text-muted">
                    {year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ genre, cells }) => (
                <tr key={genre}>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-background py-1 pr-3 text-left font-semibold whitespace-nowrap"
                  >
                    <Link href={genreHref(genre, { period })} className="hover:text-accent hover:underline">
                      {genre}
                    </Link>
                  </th>
                  {cells.map(({ count, share, top }, i) => {
                    const ink = Math.round((share / biggest) * MAX_INK);
                    return (
                      <td
                        key={years[i]}
                        title={`${genre} in ${years[i]}: ${formatShare(share)}, ${formatNumber(count)} plays`}
                        className={`h-9 text-center font-stretch-[75%] ${
                          top ? "bg-highlight font-extrabold text-on-accent" : ""
                        }`}
                        style={
                          top ? undefined : { background: `color-mix(in oklab, var(--accent) ${ink}%, var(--surface))` }
                        }
                      >
                        <span aria-hidden>{count === 0 ? "" : share < 0.005 ? "<1%" : formatWholePercent(share)}</span>
                        <span className="sr-only">
                          {`${formatShare(share)}, ${formatNumber(count)} plays${top ? ", number 1 of the year" : ""}`}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
