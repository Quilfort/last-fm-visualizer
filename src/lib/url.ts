export interface ViewParams {
  /** `?period=` value; "all" is the default and left out of the URL. */
  period?: string;
  /** `?page=` value; page 1 is the default and left out of the URL. */
  page?: number;
}

/** Builds a link to a page while keeping the view state (period, page) in the URL. */
export function buildHref(pathname: string, { period, page }: ViewParams = {}): string {
  const params = new URLSearchParams();
  if (period && period !== "all") params.set("period", period);
  if (page && page > 1) params.set("page", String(page));

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
