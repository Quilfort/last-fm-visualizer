import { describe, expect, it } from "vitest";
import { parseScrobblesCsv } from "./parse";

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
