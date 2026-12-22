import { describe, expect, it } from "vitest";
import { at, newestFirst } from "../testing";
import { consistentArtists, forgottenArtists } from "./loyalty";

describe("consistentArtists", () => {
  it("divides months with a play by months since the first play, in UTC", () => {
    const all = newestFirst(
      at("A", "2025-01-31T23:59:59Z", 98),
      at("A", "2025-02-01T00:00:00Z"),
      at("A", "2026-01-15T00:00:00Z"),
      at("B", "2026-02-01T00:00:00Z"),
    );
    expect(consistentArtists(all)).toEqual([
      expect.objectContaining({
        label: "A",
        rank: 1,
        activeMonths: 3,
        knownMonths: 14,
        count: 3 / 14,
        playsRank: 1,
        lastPlayed: new Date("2026-01-15T00:00:00Z"),
      }),
    ]);
  });

  it("needs more than 12 known months", () => {
    const all = newestFirst(
      at("Twelve", "2025-03-01T00:00:00Z", 100),
      at("Thirteen", "2025-02-28T00:00:00Z", 100),
      at("End", "2026-02-01T00:00:00Z"),
    );
    expect(consistentArtists(all).map((a) => a.label)).toEqual(["Thirteen"]);
  });

  it("needs 100 dated plays, but ranks plays with the undated ones", () => {
    const all = newestFirst(
      at("Enough", "2024-01-01T00:00:00Z", 100),
      at("Undated", "2024-01-01T00:00:00Z", 99),
      at("Undated", null, 20),
      at("End", "2026-02-01T00:00:00Z"),
    );
    expect(consistentArtists(all).map((a) => [a.label, a.playsRank])).toEqual([["Enough", 2]]);
  });

  it("breaks ties on plays, then on name", () => {
    const all = newestFirst(
      at("B", "2024-01-01T00:00:00Z", 100),
      at("A", "2024-01-01T00:00:00Z", 100),
      at("C", "2024-01-01T00:00:00Z", 101),
      at("End", "2026-01-01T00:00:00Z"),
    );
    expect(consistentArtists(all).map((a) => [a.rank, a.label])).toEqual([
      [1, "C"],
      [2, "A"],
      [3, "B"],
    ]);
  });

  it("merges spellings and shows the newest", () => {
    const all = newestFirst(at("BJÖRK", "2024-01-01T00:00:00Z", 60), at("Björk", "2025-06-01T00:00:00Z", 60));
    expect(consistentArtists(all)).toEqual([
      expect.objectContaining({ label: "Björk", activeMonths: 2, knownMonths: 18 }),
    ]);
  });
});

describe("forgottenArtists", () => {
  it("keeps artists silent for more than 365 days before the newest play, most played first", () => {
    const all = newestFirst(
      at("New", "2026-12-17T10:00:00Z"),
      at("Exactly a year", "2025-12-17T10:00:00Z", 100),
      at("Gone", "2025-12-16T10:00:00Z", 100),
      at("Long gone", "2020-01-01T00:00:00Z", 150),
      at("Few", "2020-01-01T00:00:00Z", 99),
    );
    expect(forgottenArtists(all).map((a) => [a.rank, a.label, a.count, a.playsRank])).toEqual([
      [1, "Long gone", 150, 1],
      [2, "Gone", 100, 3],
    ]);
  });
});

describe.each([
  ["consistentArtists", consistentArtists],
  ["forgottenArtists", forgottenArtists],
])("%s", (_, stat) => {
  it("returns nothing without dated plays", () => {
    expect(stat([])).toEqual([]);
    expect(stat(at("A", null, 200))).toEqual([]);
  });
});
