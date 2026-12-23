import { keyOf } from "../scrobbles/stats/rank.ts";
import { GENRE_GROUPS, parseGenre, UNKNOWN, type Genre, type GenreGroup } from "./groups.ts";
import { groupOf } from "./table.ts";

/**
 * What a lookup gave for an artist: precise genres with their votes, or nothing on
 * that day (YYYY-MM-DD). `byId` says that the artist's own ID was used.
 */
export type StoredGenres = { genres: Record<string, number> } | { checked: string; byId?: true };

/** Lookup results by `keyOf(artist)`. */
export type GenreStore = Record<string, StoredGenres>;

/** Genres filled in by hand, by artist name. They win over what a lookup found. */
export type Corrections = Record<string, { genre: string; labels?: string[] }>;

const MAX_LABELS = 5;
const RETRY_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Biggest number of votes first, then by name. */
function byVotes(genres: Record<string, number>): [string, number][] {
  return Object.entries(genres).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** The main genre with the most votes; on a tie the one with the biggest single genre, then the first in the list. */
export function mainGenre(genres: Record<string, number>): Genre {
  const groups = new Map<GenreGroup, { total: number; biggest: number }>();
  for (const [genre, votes] of Object.entries(genres)) {
    const group = groupOf(genre);
    if (!group) continue;
    const { total, biggest } = groups.get(group) ?? { total: 0, biggest: 0 };
    groups.set(group, { total: total + votes, biggest: Math.max(biggest, votes) });
  }

  const [winner] = [...groups].sort(
    ([a, x], [b, y]) =>
      y.total - x.total || y.biggest - x.biggest || GENRE_GROUPS.indexOf(a) - GENRE_GROUPS.indexOf(b),
  );
  return winner?.[0] ?? UNKNOWN;
}

/** The genre in a correction; null when it has none. People write that file, so it can hold anything. */
function correctedGenre(correction: Corrections[string] | null): Genre | null {
  return typeof correction?.genre === "string" ? parseGenre(correction.genre) : null;
}

/** The genre of every artist, found by name. */
export interface GenreIndex {
  genreOf: (artist: string) => Genre;
  /** The artist's precise genres, biggest first, at most five. */
  labelsOf: (artist: string) => string[];
}

/** Combines lookup results (later ones win, but never "nothing found" over a genre) with the corrections. */
export function buildGenreIndex(stores: GenreStore[], corrections: Corrections): GenreIndex {
  const index = new Map<string, { genre: Genre; labels: string[] }>();

  for (const store of stores) {
    for (const [key, stored] of Object.entries(store)) {
      if (!("genres" in stored)) continue;
      const labels = byVotes(stored.genres)
        .slice(0, MAX_LABELS)
        .map(([genre]) => genre);
      index.set(key, { genre: mainGenre(stored.genres), labels });
    }
  }
  for (const [artist, correction] of Object.entries(corrections)) {
    const genre = correctedGenre(correction);
    if (!genre) continue;
    const key = keyOf(artist);
    index.set(key, { genre, labels: correction.labels ?? index.get(key)?.labels ?? [] });
  }

  return {
    genreOf: (artist) => index.get(keyOf(artist))?.genre ?? UNKNOWN,
    labelsOf: (artist) => index.get(keyOf(artist))?.labels ?? [],
  };
}

/** What is wrong with the corrections, one sentence per mistake. */
export function correctionErrors(corrections: Corrections): string[] {
  return Object.entries(corrections)
    .filter(([, correction]) => !correctedGenre(correction))
    .map(([artist, correction]) =>
      typeof correction?.genre === "string"
        ? `${artist}: "${correction.genre}" is not a main genre. Pick one of: ${GENRE_GROUPS.join(", ")}.`
        : `${artist}: write it as { "genre": "Pop" }.`,
    );
}

/**
 * Whether an artist has to be looked up. With `retryExpired`, "nothing found" is
 * tried again after 90 days: MusicBrainz keeps growing. An artist ID that was not
 * used yet (`hasId`) can settle what a name could not, so that is tried at once.
 */
export function needsLookup(
  stored: StoredGenres | undefined,
  today: string,
  retryExpired: boolean,
  hasId = false,
): boolean {
  if (!stored) return true;
  if ("genres" in stored) return false;
  if (hasId && !stored.byId) return true;
  return retryExpired && Date.parse(today) - Date.parse(stored.checked) >= RETRY_DAYS * DAY_MS;
}
