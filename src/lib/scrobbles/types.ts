/** One play of one track, as exported by Last.fm. */
export interface Scrobble {
  /** Moment of the play, or `null` when Last.fm stored a bogus 1970 timestamp. */
  playedAt: Date | null;
  artist: string;
  album: string;
  track: string;
}

/** What a scrobble is grouped by in a ranking (an artist, a track, an album...). */
export interface RankSubject {
  /** Grouping key; scrobbles with the same key are counted together. */
  key: string;
  label: string;
  sublabel?: string;
}

export interface RankedItem extends RankSubject {
  rank: number;
  count: number;
}

export type Period =
  | { kind: "all" }
  | { kind: "last12" }
  | { kind: "year"; year: number };

export interface PeriodOption {
  /** Value used in the `?period=` search param. */
  value: string;
  label: string;
}

export interface HourBucket {
  /** Hour of the day, 0–23 (UTC). */
  hour: number;
  count: number;
}

export interface ListeningSummary {
  totalScrobbles: number;
  uniqueArtists: number;
  uniqueTracks: number;
  firstScrobble: Date | null;
  lastScrobble: Date | null;
}
