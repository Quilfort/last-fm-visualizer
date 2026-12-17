import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { RankedList } from "@/components/ui/RankedList";
import { formatNumber } from "@/lib/format";
import { paginate } from "@/lib/pagination";
import type { RankedItem } from "@/lib/scrobbles/types";
import { buildHref } from "@/lib/url";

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
  /** Makes each label a link, e.g. to the artist's page. */
  hrefFor?: (item: RankedItem) => string;
}

/** A complete ranking, 50 per page, with a pager. Used by the Artists, Songs and Albums pages. */
export function RankingOverview({ ranking, noun, page, basePath, period, hrefFor }: RankingOverviewProps) {
  const current = paginate(ranking, page, PAGE_SIZE);
  const firstRank = (current.page - 1) * PAGE_SIZE + 1;
  const lastRank = firstRank + current.items.length - 1;

  const subtitle =
    current.totalItems > 0
      ? `${formatNumber(firstRank)}–${formatNumber(lastRank)} of ${formatNumber(current.totalItems)} ${noun}`
      : undefined;

  return (
    <Card title={`All ${noun}`} subtitle={subtitle}>
      <div className="flex flex-col gap-10">
        <RankedList items={current.items} maxCount={ranking[0]?.count} hrefFor={hrefFor} />
        <Pagination
          page={current.page}
          totalPages={current.totalPages}
          hrefFor={(p) => buildHref(basePath, { period, page: p })}
        />
      </div>
    </Card>
  );
}
