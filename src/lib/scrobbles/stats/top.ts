import type { RankedItem, Scrobble } from "../types";
import { keyOf, rankBy } from "./rank";

export const DEFAULT_TOP_LIMIT = 10;

export function topArtists(scrobbles: Scrobble[], limit = DEFAULT_TOP_LIMIT): RankedItem[] {
  return rankBy(scrobbles, (s) => ({ key: keyOf(s.artist), label: s.artist }), limit);
}

export function topTracks(scrobbles: Scrobble[], limit = DEFAULT_TOP_LIMIT): RankedItem[] {
  return rankBy(
    scrobbles,
    (s) => ({ key: keyOf(s.artist, s.track), label: s.track, sublabel: s.artist }),
    limit,
  );
}

export function topAlbums(scrobbles: Scrobble[], limit = DEFAULT_TOP_LIMIT): RankedItem[] {
  return rankBy(
    scrobbles,
    (s) => (s.album ? { key: keyOf(s.artist, s.album), label: s.album, sublabel: s.artist } : null),
    limit,
  );
}
