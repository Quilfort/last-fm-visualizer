import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { RankedList } from "@/components/ui/RankedList";
import { formatNumber } from "@/lib/format";
import { paginate } from "@/lib/pagination";
import type { RankedItem } from "@/lib/scrobbles/types";
import { buildHref, type Show } from "@/lib/url";

const PAGE_SIZE = 50;

interface RankingOverviewProps {
  /** The full ranking, e.g. every artist in the period. */
  ranking: RankedItem[];
  /** Plural noun for what is ranked, e.g. "artists". */
  noun: string;
  page: number;
  /** Path of the current page, used for the pager links. */
  basePath: string;
  period: string;
  /** View of the Special page, kept in the pager links. */
  show?: Show;
  /** Makes each label a link, e.g. to the artist's page. */
  hrefFor?: (item: RankedItem) => string;
  /** Heading; "All artists" when left out. */
  title?: string;
  /** What the list shows, as a sentence before the "1–50 of 262 artists". */
  description?: string;
  /** Passed on to RankedList. */
  emptyMessage?: string;
  unit?: string;
  formatCount?: (count: number) => string;
  wrapSublabel?: boolean;
  /** Count that fills a whole bar; the #1's count when left out. */
  maxCount?: number;
}

/** A complete ranking, 50 per page, with a pager. Used by the overview pages and by Special. */
export function RankingOverview({
  ranking,
  noun,
  page,
  basePath,
  period,
  show,
  hrefFor,
  title = `All ${noun}`,
  description,
  emptyMessage,
  unit,
  formatCount,
  wrapSublabel,
  maxCount = ranking[0]?.count,
}: RankingOverviewProps) {
  const current = paginate(ranking, page, PAGE_SIZE);
  const firstRank = (current.page - 1) * PAGE_SIZE + 1;
  const lastRank = firstRank + current.items.length - 1;

  const range =
    current.totalItems > 0
      ? `${formatNumber(firstRank)}–${formatNumber(lastRank)} of ${formatNumber(current.totalItems)} ${noun}`
      : undefined;
  const subtitle = description && range ? `${description} Showing ${range}.` : (description ?? range);

  return (
    <Card title={title} subtitle={subtitle}>
      <div className="flex flex-col gap-10">
        <RankedList
          items={current.items}
          maxCount={maxCount}
          hrefFor={hrefFor}
          emptyMessage={emptyMessage}
          unit={unit}
          formatCount={formatCount}
          wrapSublabel={wrapSublabel}
        />
        <Pagination
          page={current.page}
          totalPages={current.totalPages}
          hrefFor={(p) => buildHref(basePath, { period, show, page: p })}
        />
      </div>
    </Card>
  );
}
