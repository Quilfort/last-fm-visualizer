import Link from "next/link";
import type { CSSProperties } from "react";
import { formatNumber } from "@/lib/format";
import type { RankedItem } from "@/lib/scrobbles/types";

interface RankedListProps {
  items: RankedItem[];
  /** Unit shown in the accessible description of each count, e.g. "plays". */
  unit?: string;
  /** How a count is written, e.g. as a percentage. */
  formatCount?: (count: number) => string;
  emptyMessage?: string;
  /** Count that fills a whole bar. Defaults to the first item's count; pass the #1 count on later pages. */
  maxCount?: number;
  /** Makes each label a link, e.g. to the artist's page. */
  hrefFor?: (item: RankedItem) => string;
  /** Lets a long sublabel continue on a second line instead of cutting it off with …. */
  wrapSublabel?: boolean;
}

/**
 * A chart: a narrow pink rank number, the name, and a blue bar showing each
 * count relative to the #1 item. Used for every "top X" list.
 */
export function RankedList({
  items,
  unit = "plays",
  formatCount = formatNumber,
  emptyMessage = "No plays in this period.",
  maxCount,
  hrefFor,
  wrapSublabel = false,
}: RankedListProps) {
  if (items.length === 0) {
    return <p className="text-sm text-muted">{emptyMessage}</p>;
  }

  const max = maxCount ?? items[0].count;
  // Room for the widest rank on this list, so the names line up.
  const rankWidth = `${Math.max(2, String(items[items.length - 1].rank).length) * 0.62 + 0.3}em`;

  return (
    <ol className="flex flex-col gap-3.5">
      {items.map((item) => (
        <li
          key={item.key}
          className="grid grid-cols-[var(--rank)_1fr_auto] items-start gap-x-3 text-2xl"
          style={{ "--rank": rankWidth } as CSSProperties}
        >
          <span className="text-right leading-none font-extrabold tabular-nums text-highlight font-stretch-[62%]">
            {item.rank}
          </span>

          <div className="min-w-0 text-sm">
            <p className="truncate leading-tight font-semibold" title={item.label}>
              {hrefFor ? (
                <Link href={hrefFor(item)} className="hover:text-accent hover:underline">
                  {item.label}
                </Link>
              ) : (
                item.label
              )}
            </p>
            {item.sublabel && (
              <p className={`text-muted ${wrapSublabel ? "" : "truncate"}`} title={item.sublabel}>
                {item.sublabel}
              </p>
            )}
            <div className="mt-1.5 h-1.5 bg-track" aria-hidden>
              <div className="h-full bg-accent" style={{ width: `${(item.count / max) * 100}%` }} />
            </div>
          </div>

          <span
            className="pt-px text-base leading-tight font-semibold tabular-nums font-stretch-[75%]"
            aria-label={`${formatCount(item.count)} ${unit}`}
          >
            {formatCount(item.count)}
          </span>
        </li>
      ))}
    </ol>
  );
}
