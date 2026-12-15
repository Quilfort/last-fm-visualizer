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
