import type { ListeningSummary, Scrobble } from "../types";
import { keyOf } from "./rank";

export function summarize(scrobbles: Scrobble[]): ListeningSummary {
  const artists = new Set<string>();
  const tracks = new Set<string>();
  let first: Date | null = null;
  let last: Date | null = null;

  for (const { artist, track, playedAt } of scrobbles) {
    artists.add(keyOf(artist));
    tracks.add(keyOf(artist, track));
    if (playedAt) {
      if (!first || playedAt < first) first = playedAt;
      if (!last || playedAt > last) last = playedAt;
    }
  }

  return {
    totalScrobbles: scrobbles.length,
    uniqueArtists: artists.size,
    uniqueTracks: tracks.size,
    firstScrobble: first,
    lastScrobble: last,
  };
}
