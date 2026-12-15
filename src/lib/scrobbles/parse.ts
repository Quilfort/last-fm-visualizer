import Papa from "papaparse";
import type { Scrobble } from "./types";

/** A row of the Last.fm CSV export, exactly as it appears in the file. */
interface CsvRow {
  uts: string;
  utc_time: string;
  artist: string;
  artist_mbid: string;
  album: string;
  album_mbid: string;
  track: string;
  track_mbid: string;
}

/**
 * Anything before this moment is a placeholder timestamp (Last.fm writes
 * `uts` 1, 2, 3... for plays it could not date). 2002 predates Last.fm itself.
 */
const EARLIEST_REAL_TIMESTAMP = Date.UTC(2002, 0, 1);

function toPlayedAt(uts: string): Date | null {
  const ms = Number(uts) * 1000;
  return Number.isFinite(ms) && ms >= EARLIEST_REAL_TIMESTAMP ? new Date(ms) : null;
}

function toScrobble(row: CsvRow): Scrobble {
  return {
    playedAt: toPlayedAt(row.uts),
    artist: row.artist.trim(),
    album: row.album.trim(),
    track: row.track.trim(),
  };
}

/** Parses the text of a Last.fm scrobbles CSV export. */
export function parseScrobblesCsv(csv: string): Scrobble[] {
  const { data } = Papa.parse<CsvRow>(csv, { header: true, skipEmptyLines: true });
  return data.filter((row) => row.artist && row.track).map(toScrobble);
}
