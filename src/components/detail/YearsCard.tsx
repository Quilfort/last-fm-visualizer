import { CountBarChart } from "@/components/charts/CountBarChart";
import { Card } from "@/components/ui/Card";
import { formatMonth, formatNumber } from "@/lib/format";
import type { MonthCount, YearCount, YearRank } from "@/lib/scrobbles/stats/detail";

interface YearsCardProps {
  years: YearCount[];
  bestYear: YearCount | null;
  bestMonth: MonthCount | null;
  /** Leave empty for something that is not ranked. */
  yearRanks: YearRank[];
  /** What is ranked, e.g. "artists", used in the explanation. */
  noun: string;
}

/** Plays per year, the best year and month, and the position in each year's chart. Always all time. */
export function YearsCard({ years, bestYear, bestMonth, yearRanks, noun }: YearsCardProps) {
  if (years.length === 0) {
    return (
      <Card title="Over the years">
        <p className="text-sm text-muted">No dated plays.</p>
      </Card>
    );
  }

  const bars = years.map(({ year, count }) => ({ label: String(year), count }));
  const highlights = [
    bestYear && `Best year: ${bestYear.year} (${formatNumber(bestYear.count)} plays)`,
    bestMonth && `best month: ${formatMonth(bestMonth.year, bestMonth.month)} (${formatNumber(bestMonth.count)})`,
  ].filter(Boolean);

  return (
    <Card title="Over the years" subtitle={`All time, whatever the period filter. ${highlights.join(", ")}.`}>
      <div className="flex flex-col gap-8">
        <CountBarChart data={bars} height={220} labelInterval="preserveStartEnd" />
        {yearRanks.length > 0 && (
          <div>
            <h3 className="mb-3 text-lg font-bold font-stretch-[112%]">Position among your {noun}, per year</h3>
            <ul className="flex flex-wrap gap-2">
              {yearRanks.map(({ year, rank, count }) => (
                <li
                  key={year}
                  className="flex flex-col bg-surface px-2.5 pt-1 pb-1.5 tabular-nums"
                  title={rank ? `${formatNumber(count)} plays in ${year}` : `No plays in ${year}`}
                >
                  <span className="text-xs text-muted">{year}</span>
                  <span
                    className={`text-2xl leading-none font-extrabold font-stretch-[62%] ${rank ? "text-highlight" : "text-muted"}`}
                  >
                    {rank ? formatNumber(rank) : "–"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}
