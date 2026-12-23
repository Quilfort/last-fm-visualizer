import { describe, expect, it } from "vitest";
import { buildGenreIndex } from "@/lib/genres/genres";
import { at, newestFirst, scrobble } from "../testing";
import { countArtists, filterByGenre, genresPerYear, topGenres, topGenresByTimeOfDay } from "./genres";

const { genreOf } = buildGenreIndex(
  [{ a: { genres: { pop: 1 } }, b: { genres: { rock: 1 } }, c: { genres: { pop: 1 } } }],
  {},
);

describe("topGenres", () => {
  it("adds up the plays of all artists of a genre and leaves Unknown out", () => {
    const plays = [...at("A", null, 2), ...at("B", null, 3), ...at("C", null, 2), ...at("Who", null, 9)];
    expect(topGenres(plays, genreOf).map(({ label, count, rank }) => [rank, label, count])).toEqual([
      [1, "Pop", 4],
      [2, "Rock", 3],
    ]);
  });
});

describe("filterByGenre and countArtists", () => {
  it("finds the plays of a genre, Unknown included", () => {
    const plays = [scrobble("A", "1"), scrobble("a", "2"), scrobble("C", "1"), scrobble("Who", "1")];
    expect(filterByGenre(plays, genreOf, "Pop")).toHaveLength(3);
    expect(countArtists(filterByGenre(plays, genreOf, "Pop"))).toBe(2);
    expect(filterByGenre(plays, genreOf, "Unknown").map((s) => s.artist)).toEqual(["Who"]);
  });
});

describe("genresPerYear", () => {
  const plays = newestFirst(
    at("A", "2020-05-01T00:00:00Z", 3),
    at("Who", "2020-05-01T00:00:00Z", 1),
    at("B", "2022-05-01T00:00:00Z", 2),
    at("A", "2022-05-01T00:00:00Z", 2),
    at("B", null, 50),
  );
  const { years, rows } = genresPerYear(plays, genreOf);

  it("has every year from the first to the last play, also a quiet one", () => {
    expect(years).toEqual([2020, 2021, 2022]);
  });

  it("orders the genres by their all-time plays and counts undated plays only there", () => {
    expect(rows.map((row) => row.genre)).toEqual(["Rock", "Pop"]);
    expect(rows[0].cells.map((cell) => cell.count)).toEqual([0, 0, 2]);
  });

  it("gives the share of all dated plays in the year, Unknown included", () => {
    expect(rows[1].cells.map((cell) => cell.share)).toEqual([0.75, 0, 0.5]);
  });

  it("marks one #1 per year; a tie goes to the genre that is bigger over all time", () => {
    expect(rows.map((row) => row.cells.map((cell) => cell.top))).toEqual([
      [false, false, true],
      [true, false, false],
    ]);
  });

  it("is empty without dated plays", () => {
    expect(genresPerYear(at("A", null, 2), genreOf).years).toEqual([]);
  });
});

describe("topGenresByTimeOfDay", () => {
  it("ranks the genres of each part of the day", () => {
    const plays = [...at("A", "2024-01-01T07:00:00Z", 2), ...at("B", "2024-01-01T19:00:00Z", 1)];
    const top = topGenresByTimeOfDay(plays, genreOf).map(({ slot, items }) => [slot.id, items[0]?.label]);
    expect(top).toEqual([
      ["morning", "Pop"],
      ["afternoon", undefined],
      ["evening", "Rock"],
      ["night", undefined],
    ]);
  });
});
