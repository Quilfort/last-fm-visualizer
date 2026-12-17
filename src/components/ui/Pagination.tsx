import Link from "next/link";
import { pageWindow } from "@/lib/pagination";
import { Icon } from "./Icon";

interface PaginationProps {
  page: number;
  totalPages: number;
  /** Builds the link to a page number. */
  hrefFor: (page: number) => string;
  /**
   * Whether a page link scrolls to the top (the default). Pass false when the
   * list sits low on a long page, so you stay at the list.
   */
  scroll?: boolean;
}

const ITEM = "flex h-9 min-w-9 items-center justify-center px-2 text-sm font-semibold tabular-nums";

/** Previous / numbered / next page links. Renders nothing for a single page. */
export function Pagination({ page, totalPages, hrefFor, scroll = true }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1">
      <PageArrow direction="previous" target={page > 1 ? hrefFor(page - 1) : null} scroll={scroll} />

      {pageWindow(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className={`${ITEM} text-muted`} aria-hidden>
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            scroll={scroll}
            aria-current={p === page ? "page" : undefined}
            className={`${ITEM} ${p === page ? "border-b-4 border-highlight pt-1" : "hover:bg-surface"}`}
          >
            {p}
          </Link>
        ),
      )}

      <PageArrow direction="next" target={page < totalPages ? hrefFor(page + 1) : null} scroll={scroll} />
    </nav>
  );
}

function PageArrow({
  direction,
  target,
  scroll,
}: {
  direction: "previous" | "next";
  target: string | null;
  scroll: boolean;
}) {
  const label = direction === "previous" ? "Previous page" : "Next page";
  const icon = <Icon name={direction === "previous" ? "arrowLeft" : "arrowRight"} className="size-4" />;

  return target ? (
    <Link href={target} scroll={scroll} aria-label={label} className={`${ITEM} hover:bg-surface`}>
      {icon}
    </Link>
  ) : (
    <span aria-hidden className={`${ITEM} text-muted opacity-40`}>
      {icon}
    </span>
  );
}
