/** Which full list a detail page shows. */
export type DetailList = "songs" | "history";

const SHOWS = ["time", "consistency", "forgotten", "records"] as const;

/** Which view the Special page shows. */
export type Show = (typeof SHOWS)[number];

export interface ViewParams {
  /** `?period=` value; "all" is the default and left out of the URL. */
  period?: string;
  /** `?page=` value; page 1 is the default and left out of the URL. */
  page?: number;
  /** `?list=` value on a detail page; "songs" is the default and left out of the URL. */
  list?: DetailList;
  /** `?show=` value on the Special page; "time" is the default and left out of the URL. */
  show?: Show;
}

/**
 * Builds a link to a page while keeping the view state (period, show, list, page)
 * in the URL. `names` go first in the query, e.g. the artist of a detail page.
 */
export function buildHref(
  pathname: string,
  { period, page, list, show }: ViewParams = {},
  names: Record<string, string> = {},
): string {
  const params = new URLSearchParams(names);
  if (period && period !== "all") params.set("period", period);
  if (show && show !== "time") params.set("show", show);
  if (list && list !== "songs") params.set("list", list);
  if (page && page > 1) params.set("page", String(page));

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * The current page with one search param changed; `null` removes it. Everything
 * else in the URL stays (the names on a detail page, the list, the view), except
 * the page number: other content starts at page 1 again.
 */
export function hrefWithParam(pathname: string, search: string, name: string, value: string | null): string {
  const params = new URLSearchParams(search);
  if (value === null) params.delete(name);
  else params.set(name, value);
  params.delete("page");

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/** Link to the page of an artist. */
export function artistHref(artist: string, view?: ViewParams): string {
  return buildHref("/artist", view, { name: artist });
}

/** Link to the page of an album; the artist is part of the URL because albums are grouped per artist. */
export function albumHref(artist: string, album: string, view?: ViewParams): string {
  return buildHref("/album", view, { artist, album });
}

/** Link to the page of a main genre. */
export function genreHref(genre: string, view?: ViewParams): string {
  return buildHref("/genre", view, { name: genre });
}

/** The first value of a search param, or "" when it is missing. */
export function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/** Turns a `?list=` value into a DetailList; anything unknown means "songs". */
export function parseList(value: string | string[] | undefined): DetailList {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "history" ? "history" : "songs";
}

/** Turns a `?show=` value into a Show; anything unknown means "time". */
export function parseShow(value: string | string[] | undefined): Show {
  const raw = firstParam(value);
  return SHOWS.find((show) => show === raw) ?? "time";
}
