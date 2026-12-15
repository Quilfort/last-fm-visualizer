export interface Page<T> {
  items: T[];
  /** Current page, 1-based, clamped to the available pages. */
  page: number;
  totalPages: number;
  totalItems: number;
}

/** Turns a `?page=` value into a page number; anything invalid means page 1. */
export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number(raw);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/**
 * The page numbers to show in a pager: the first and last page, and the pages
 * around the current one. "gap" marks skipped pages (shown as …).
 * Example: page 6 of 20 → [1, "gap", 4, 5, 6, 7, 8, "gap", 20]
 */
export function pageWindow(page: number, totalPages: number, radius = 2): (number | "gap")[] {
  const result: (number | "gap")[] = [];
  for (let p = 1; p <= totalPages; p++) {
    const nearCurrent = Math.abs(p - page) <= radius;
    if (p === 1 || p === totalPages || nearCurrent) result.push(p);
    else if (result.at(-1) !== "gap") result.push("gap");
  }
  return result;
}

/** Cuts one page out of a list. A page past the end shows the last page. */
export function paginate<T>(items: T[], page: number, pageSize: number): Page<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    page: current,
    totalPages,
    totalItems: items.length,
  };
}
