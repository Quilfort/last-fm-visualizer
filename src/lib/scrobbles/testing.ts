import type { Scrobble } from "./types";

/** Builds a scrobble for tests. `playedAt` is an ISO string in UTC, or null for an undated play. */
export function scrobble(
  artist: string,
  track: string,
  playedAt: string | null = "2024-06-01T12:00:00Z",
  album = "",
): Scrobble {
  return { artist, track, album, playedAt: playedAt ? new Date(playedAt) : null };
}

/** `count` plays of different songs by one artist, all at the same moment. */
export function at(artist: string, playedAt: string | null, count = 1): Scrobble[] {
  return Array.from({ length: count }, (_, i) => scrobble(artist, `song ${i}`, playedAt));
}

/** Joins groups of plays in the order of an export: newest first, undated plays last. */
export function newestFirst(...groups: Scrobble[][]): Scrobble[] {
  return groups.flat().sort((a, b) => (b.playedAt?.getTime() ?? 0) - (a.playedAt?.getTime() ?? 0));
}
