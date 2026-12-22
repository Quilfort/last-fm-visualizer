import { buildPeriodData, type PeriodData, type SearchParams } from "./pageData";
import { filterByPeriod, latestPlay } from "./period";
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

function withPeriod(all: Scrobble[], subjectAll: Scrobble[], searchParams: SearchParams): SubjectData | null {
  if (subjectAll.length === 0) return null;
  const data = buildPeriodData(all, searchParams);
  return { ...data, all, subjectAll, subjectInPeriod: filterByPeriod(subjectAll, data.period, latestPlay(all)) };
}

/** The plays of an artist plus the period data, or null when it was never played. */
export function artistData(all: Scrobble[], artist: string, searchParams: SearchParams = {}): SubjectData | null {
  return withPeriod(all, filterByArtist(all, artist), searchParams);
}

/** The plays of an album plus the period data, or null when it was never played. */
export function albumData(
  all: Scrobble[],
  artist: string,
  album: string,
  searchParams: SearchParams = {},
): SubjectData | null {
  return withPeriod(all, filterByAlbum(all, artist, album), searchParams);
}
