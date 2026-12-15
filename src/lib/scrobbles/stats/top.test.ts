import { describe, expect, it } from "vitest";
import { scrobble } from "../testing";
import { rankBy } from "./rank";
import { topAlbums, topArtists, topTracks } from "./top";

describe("rankBy", () => {
  it("ranks by count, then alphabetically, and respects the limit", () => {
    const plays = [scrobble("B", "x"), scrobble("A", "x"), scrobble("C", "x"), scrobble("C", "y")];

    const result = rankBy(plays, (s) => ({ key: s.artist, label: s.artist }), 2);

    expect(result.map(({ label, count, rank }) => [rank, label, count])).toEqual([
      [1, "C", 2],
      [2, "A", 1],
    ]);
  });
});

describe("topArtists", () => {
  it("groups artist names case-insensitively and shows the first spelling seen", () => {
    const plays = [scrobble("Charli xcx", "a"), scrobble("Charli XCX", "b"), scrobble("Other", "c")];

    expect(topArtists(plays)[0]).toMatchObject({ label: "Charli xcx", count: 2 });
  });
});

describe("topTracks", () => {
  it("keeps tracks with the same title by different artists apart", () => {
    const plays = [scrobble("A", "Intro"), scrobble("B", "Intro"), scrobble("A", "Intro")];

    expect(topTracks(plays).map(({ sublabel, count }) => [sublabel, count])).toEqual([
      ["A", 2],
      ["B", 1],
    ]);
  });
});

describe("topAlbums", () => {
  it("ignores plays without an album", () => {
    const plays = [scrobble("A", "x", null, "Album"), scrobble("A", "y", null, "")];

    expect(topAlbums(plays)).toEqual([
      expect.objectContaining({ label: "Album", sublabel: "A", count: 1 }),
    ]);
  });
});
