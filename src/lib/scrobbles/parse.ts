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

/** The columns line 1 of a Last.fm scrobbles export must have, in this order. */
export const EXPECTED_COLUMNS = [
  "uts",
  "utc_time",
  "artist",
  "artist_mbid",
  "album",
  "album_mbid",
  "track",
  "track_mbid",
] as const;

export const EXPECTED_HEADER = EXPECTED_COLUMNS.join(",");

/**
 * Whether the start of a file is the header of a scrobbles export. Only the
 * first line counts; a BOM, a Windows line ending and quotes around the
 * column names are allowed.
 */
export function isValidHeader(text: string): boolean {
  const firstLine = text.replace(/^﻿/, "").split(/\r?\n/, 1)[0];
  const columns = firstLine.split(",").map((column) => column.trim().replace(/^"(.*)"$/, "$1"));
  return columns.length === EXPECTED_COLUMNS.length && columns.every((column, i) => column === EXPECTED_COLUMNS[i]);
}
