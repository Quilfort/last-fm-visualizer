import "server-only";
import { loadScrobbles } from "./load";
import { getPeriodData, type PeriodData, type SearchParams } from "./pageData";
import { filterByPeriod } from "./period";
import { filterByAlbum, filterByArtist } from "./stats/detail";
import type { Scrobble } from "./types";

export interface SubjectData extends PeriodData {
  /** Every play in the export. */
  all: Scrobble[];
  /** The plays of this artist or album, all time, newest first. */
  subjectAll: Scrobble[];
  /** The plays of this artist or album in the chosen period, newest first. */
  subjectInPeriod: Scrobble[];
}

/**
 * The name from a URL segment. Next.js hands route params over still
 * percent-encoded, so "AC%2FDC" becomes "AC/DC" here.
 */
export function fromSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment; // not valid percent-encoding: take it as written
  }
}

async function withPeriod(
  searchParams: SearchParams,
  select: (all: Scrobble[]) => Scrobble[],
): Promise<SubjectData | null> {
  const all = await loadScrobbles();
  const subjectAll = select(all);
  if (subjectAll.length === 0) return null;

  const data = await getPeriodData(searchParams);
  return { ...data, all, subjectAll, subjectInPeriod: filterByPeriod(subjectAll, data.period) };
}

/** The plays of an artist (by URL segment) plus the period data, or null when it was never played. */
export function getArtistData(artistSegment: string, searchParams: SearchParams = {}): Promise<SubjectData | null> {
  const artist = fromSegment(artistSegment);
  return withPeriod(searchParams, (all) => filterByArtist(all, artist));
}

/** The plays of an album (by URL segments) plus the period data, or null when it was never played. */
export function getAlbumData(
  artistSegment: string,
  albumSegment: string,
  searchParams: SearchParams = {},
): Promise<SubjectData | null> {
  const artist = fromSegment(artistSegment);
  const album = fromSegment(albumSegment);
  return withPeriod(searchParams, (all) => filterByAlbum(all, artist, album));
}
