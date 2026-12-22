import { describe, expect, it } from "vitest";
import { availableYears, filterByPeriod, parsePeriod, periodPhrase, periodTest } from "./period";
import { scrobble } from "./testing";

describe("parsePeriod", () => {
  it.each([
    [undefined, { kind: "all" }],
    ["nonsense", { kind: "all" }],
    ["last12", { kind: "last12" }],
    ["2024", { kind: "year", year: 2024 }],
    [["2023", "2024"], { kind: "year", year: 2023 }],
  ])("parses %j", (input, expected) => {
    expect(parsePeriod(input)).toEqual(expected);
  });
});

describe("filterByPeriod", () => {
  const plays = [
    scrobble("A", "new", "2026-12-15T10:00:00Z"),
    scrobble("A", "recent", "2026-01-10T10:00:00Z"),
    scrobble("A", "old", "2024-03-01T10:00:00Z"),
    scrobble("A", "undated", null),
  ];
  const tracks = (period: Parameters<typeof filterByPeriod>[1]) =>
    filterByPeriod(plays, period).map((s) => s.track);

  it("keeps everything, including undated plays, for all time", () => {
    expect(tracks({ kind: "all" })).toEqual(["new", "recent", "old", "undated"]);
  });

  it("keeps only plays from that UTC year", () => {
    expect(tracks({ kind: "year", year: 2024 })).toEqual(["old"]);
  });

  it("counts the last 12 months back from the newest play", () => {
    expect(tracks({ kind: "last12" })).toEqual(["new", "recent"]);
  });

  it("counts back from `now` when it is given", () => {
    const now = Date.UTC(2030, 0, 1);
    expect(filterByPeriod(plays, { kind: "last12" }, now)).toEqual([]);
  });
});

describe("periodTest", () => {
  it("rejects undated plays except for all time", () => {
    expect(periodTest({ kind: "all" }, 0)(null)).toBe(true);
    expect(periodTest({ kind: "last12" }, 0)(null)).toBe(false);
    expect(periodTest({ kind: "year", year: 2024 }, 0)(null)).toBe(false);
  });
});

describe("availableYears", () => {
  it("lists years with plays, newest first, ignoring undated plays", () => {
    const plays = [
      scrobble("A", "a", "2020-05-01T00:00:00Z"),
      scrobble("A", "b", "2024-05-01T00:00:00Z"),
      scrobble("A", "c", null),
    ];

    expect(availableYears(plays)).toEqual([2024, 2020]);
  });
});

describe("periodPhrase", () => {
  it("finishes a sentence for every kind of period", () => {
    expect(periodPhrase({ kind: "all" })).toBe("since your first scrobble");
    expect(periodPhrase({ kind: "last12" })).toBe("in the last 12 months");
    expect(periodPhrase({ kind: "year", year: 2024 })).toBe("in 2024");
  });
});
