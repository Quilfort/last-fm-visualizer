import { describe, expect, it } from "vitest";
import { isValidHeader, parseExport, parseScrobblesCsv } from "./parse";

const HEADER = "uts,utc_time,artist,artist_mbid,album,album_mbid,track,track_mbid";

describe("parseScrobblesCsv", () => {
  it("parses quoted fields that contain commas", () => {
    const csv = `${HEADER}\n"1797347475","15 Dec 2026, 15:11","Bon Iver","","i,i","","Hey, Ma",""`;

    expect(parseScrobblesCsv(csv)).toEqual([
      { artist: "Bon Iver", album: "i,i", track: "Hey, Ma", playedAt: new Date(1797347475 * 1000) },
    ]);
  });

  it("marks placeholder 1970 timestamps as undated", () => {
    const csv = `${HEADER}\n"3","01 Jan 1970, 00:00","Eminem","","The Eminem Show","","'Till I Collapse",""`;

    expect(parseScrobblesCsv(csv)[0].playedAt).toBeNull();
  });

  it("skips empty lines and rows without artist or track", () => {
    const csv = `${HEADER}\n"1797347475","","","","","","Track",""\n\n`;

    expect(parseScrobblesCsv(csv)).toEqual([]);
  });
});

describe("isValidHeader", () => {
  it.each([
    ["the exact header", HEADER],
    ["the header followed by rows", `${HEADER}\n"1","x","A","","B","","C",""`],
    ["a byte order mark", `\uFEFF${HEADER}\n`],
    ["a Windows line ending", `${HEADER}\r\n"1"`],
    ["quoted column names", HEADER.split(",").map((c) => `"${c}"`).join(",")],
  ])("accepts %s", (_, text) => {
    expect(isValidHeader(text)).toBe(true);
  });

  it.each([
    ["an empty file", ""],
    ["a missing column", "uts,utc_time,artist,artist_mbid,album,album_mbid,track"],
    ["an extra column", `${HEADER},extra`],
    ["columns in another order", "utc_time,uts,artist,artist_mbid,album,album_mbid,track,track_mbid"],
    ["another export type", "uts,utc_time,artist,artist_mbid,track,track_mbid"],
    ["data on line 1", `"1797347475","15 Dec 2026, 15:11","Bon Iver","","i,i","","Hey, Ma",""\n${HEADER}`],
  ])("refuses %s", (_, text) => {
    expect(isValidHeader(text)).toBe(false);
  });
});

describe("parseExport", () => {
  it("keeps one artist ID and one song ID per artist, whatever the case of the name", () => {
    const { scrobbles, artistIds } = parseExport(
      [
        "uts,utc_time,artist,artist_mbid,album,album_mbid,track,track_mbid",
        '"3","","HAIM","","","","The Wire",""',
        '"2","","Haim","","","","Falling","song-1"',
        '"1","","HAIM","artist-1","","","Forever","song-2"',
        '"1","","Nobody","","","","Song",""',
      ].join("\n"),
    );
    expect(scrobbles).toHaveLength(4);
    expect(artistIds).toEqual(new Map([["haim", { artistId: "artist-1", songId: "song-1" }]]));
  });
});
