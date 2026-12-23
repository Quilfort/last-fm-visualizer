import type { RankedItem, Scrobble } from "../types.ts";
import { keyOf, rankBy } from "./rank.ts";

/* Each function returns the full ranking, or only the first `limit` items. */

export function topArtists(scrobbles: Scrobble[], limit?: number): RankedItem[] {
  return rankBy(scrobbles, (s) => ({ key: keyOf(s.artist), label: s.artist }), limit);
}

export function topTracks(scrobbles: Scrobble[], limit?: number): RankedItem[] {
  return rankBy(
    scrobbles,
    (s) => ({ key: keyOf(s.artist, s.track), label: s.track, sublabel: s.artist }),
    limit,
  );
}

export function topAlbums(scrobbles: Scrobble[], limit?: number): RankedItem[] {
  return rankBy(
    scrobbles,
    (s) => (s.album ? { key: keyOf(s.artist, s.album), label: s.album, sublabel: s.artist } : null),
    limit,
  );
}
