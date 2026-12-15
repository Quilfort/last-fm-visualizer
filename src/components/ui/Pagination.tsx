import Link from "next/link";
import { pageWindow } from "@/lib/pagination";
import { Icon } from "./Icon";

interface PaginationProps {
  page: number;
  totalPages: number;
  /** Builds the link to a page number. */
  hrefFor: (page: number) => string;
}

const ITEM = "flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm tabular-nums";

/** Previous / numbered / next page links. Renders nothing for a single page. */
export function Pagination({ page, totalPages, hrefFor }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1">
      <PageArrow direction="previous" target={page > 1 ? hrefFor(page - 1) : null} />

      {pageWindow(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className={`${ITEM} text-muted`} aria-hidden>
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${ITEM} ${p === page ? "bg-accent font-semibold text-white" : "hover:bg-track"}`}
          >
            {p}
          </Link>
        ),
      )}

      <PageArrow direction="next" target={page < totalPages ? hrefFor(page + 1) : null} />
    </nav>
  );
}

function PageArrow({ direction, target }: { direction: "previous" | "next"; target: string | null }) {
  const label = direction === "previous" ? "Previous page" : "Next page";
  const icon = <Icon name={direction === "previous" ? "arrowLeft" : "arrowRight"} className="size-4" />;

  return target ? (
    <Link href={target} aria-label={label} className={`${ITEM} hover:bg-track`}>
      {icon}
    </Link>
  ) : (
    <span aria-hidden className={`${ITEM} text-muted opacity-40`}>
      {icon}
    </span>
  );
}
