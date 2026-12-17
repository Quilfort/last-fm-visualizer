/** Which full list a detail page shows. */
export type DetailList = "songs" | "history";

export interface ViewParams {
  /** `?period=` value; "all" is the default and left out of the URL. */
  period?: string;
  /** `?page=` value; page 1 is the default and left out of the URL. */
  page?: number;
  /** `?list=` value on a detail page; "songs" is the default and left out of the URL. */
  list?: DetailList;
}

/** Builds a link to a page while keeping the view state (period, page, list) in the URL. */
export function buildHref(pathname: string, { period, page, list }: ViewParams = {}): string {
  const params = new URLSearchParams();
  if (period && period !== "all") params.set("period", period);
  if (list && list !== "songs") params.set("list", list);
  if (page && page > 1) params.set("page", String(page));

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * A name as one URL path segment. Dots are encoded too, so names like "." or
 * ".." stay a segment instead of being read as "this/parent folder".
 */
export function toSegment(name: string): string {
  return encodeURIComponent(name).replaceAll(".", "%2E");
}

/** Link to the page of an artist. */
export function artistHref(artist: string, view?: ViewParams): string {
  return buildHref(`/artists/${toSegment(artist)}`, view);
}

/** Link to the page of an album; the artist is part of the URL because albums are grouped per artist. */
export function albumHref(artist: string, album: string, view?: ViewParams): string {
  return buildHref(`/albums/${toSegment(artist)}/${toSegment(album)}`, view);
}

/** Turns a `?list=` value into a DetailList; anything unknown means "songs". */
export function parseList(value: string | string[] | undefined): DetailList {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "history" ? "history" : "songs";
}
