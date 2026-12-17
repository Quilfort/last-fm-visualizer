import Link from "next/link";
import { formatNumber } from "@/lib/format";
import type { RankedItem } from "@/lib/scrobbles/types";

interface RankedListProps {
  items: RankedItem[];
  /** Unit shown in the accessible description of each count, e.g. "plays". */
  unit?: string;
  emptyMessage?: string;
  /** Count that fills a whole bar. Defaults to the first item's count; pass the #1 count on later pages. */
  maxCount?: number;
  /** Makes each label a link, e.g. to the artist's page. */
  hrefFor?: (item: RankedItem) => string;
}

/**
 * A numbered list with a count per row and a bar showing each count relative
 * to the #1 item. Used for every "top X" list.
 */
export function RankedList({
  items,
  unit = "plays",
  emptyMessage = "No plays in this period.",
  maxCount,
  hrefFor,
}: RankedListProps) {
  if (items.length === 0) {
    return <p className="text-sm text-muted">{emptyMessage}</p>;
  }

  const max = maxCount ?? items[0].count;

  return (
    <ol className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.key} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3">
          <span className="text-right text-sm tabular-nums text-muted">{item.rank}</span>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium" title={item.label}>
              {hrefFor ? (
                <Link href={hrefFor(item)} className="hover:text-accent hover:underline">
                  {item.label}
                </Link>
              ) : (
                item.label
              )}
            </p>
            {item.sublabel && (
              <p className="truncate text-xs text-muted" title={item.sublabel}>
                {item.sublabel}
              </p>
            )}
            <div className="mt-1 h-1 rounded-full bg-track" aria-hidden>
              <div
                className="h-1 rounded-full bg-accent"
                style={{ width: `${(item.count / max) * 100}%` }}
              />
            </div>
          </div>

          <span className="text-sm tabular-nums" aria-label={`${formatNumber(item.count)} ${unit}`}>
            {formatNumber(item.count)}
          </span>
        </li>
      ))}
    </ol>
  );
}
