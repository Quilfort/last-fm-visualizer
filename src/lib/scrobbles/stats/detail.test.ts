import { describe, expect, it } from "vitest";
import { scrobble } from "../testing";
import {
  bestMonth,
  busiestDay,
  countByWeekday,
  daysBetween,
  detailStats,
  favouriteTimeSlot,
  filterByAlbum,
  filterByArtist,
  firstAndLastPlay,
  longestStreak,
  playsByYear,
  rankPerYear,
} from "./detail";
import { filterByPeriod } from "../period";
import { keyOf } from "./rank";
import { topArtists } from "./top";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe("filterByArtist / filterByAlbum", () => {
  const plays = [
    scrobble("Radiohead", "Airbag", "2024-01-01T10:00:00Z", "OK Computer"),
    scrobble("radiohead", "Creep", "2024-01-02T10:00:00Z", "Pablo Honey"),
    scrobble("Other", "Faith", "2024-01-03T10:00:00Z", "OK Computer"),
    scrobble("Radiohead", "Live", "2024-01-04T10:00:00Z", ""),
  ];

  it("matches the artist case-insensitively", () => {
    expect(filterByArtist(plays, "RADIOHEAD").map((s) => s.track)).toEqual(["Airbag", "Creep", "Live"]);
  });

  it("matches an album only for its own artist and skips plays without an album", () => {
    expect(filterByAlbum(plays, "Radiohead", "ok computer").map((s) => s.track)).toEqual(["Airbag"]);
    expect(filterByAlbum(plays, "Radiohead", "")).toEqual([]);
  });
});

describe("playsByYear", () => {
  it("counts per UTC year, fills quiet years with 0 and skips undated plays", () => {
    const plays = [
      scrobble("A", "x", "2020-12-31T23:59:00Z"),
      scrobble("A", "x", "2022-01-01T00:00:00Z"),
      scrobble("A", "x", "2022-06-01T00:00:00Z"),
      scrobble("A", "x", null),
    ];

    expect(playsByYear(plays, 2020, 2023)).toEqual([
      { year: 2020, count: 1 },
      { year: 2021, count: 0 },
      { year: 2022, count: 2 },
      { year: 2023, count: 0 },
    ]);
  });
});

describe("bestMonth", () => {
  it("returns the month with the most plays, the earliest on a tie", () => {
    const plays = [
      scrobble("A", "x", "2021-03-01T10:00:00Z"),
      scrobble("A", "x", "2021-03-20T10:00:00Z"),
      scrobble("A", "x", "2019-07-01T10:00:00Z"),
      scrobble("A", "x", "2019-07-02T10:00:00Z"),
    ];

    expect(bestMonth(plays)).toEqual({ year: 2019, month: 6, count: 2 });
    expect(bestMonth([scrobble("A", "x", null)])).toBeNull();
  });
});

describe("rankPerYear", () => {
  it("gives the position in each year's ranking, or null in a year without plays", () => {
    const plays = [
      scrobble("A", "x", "2023-01-01T10:00:00Z"),
      scrobble("B", "x", "2023-01-02T10:00:00Z"),
      scrobble("B", "x", "2023-01-03T10:00:00Z"),
      scrobble("A", "x", "2024-01-01T10:00:00Z"),
      scrobble("C", "x", "2025-01-01T10:00:00Z"),
    ];

    expect(rankPerYear(plays, [2023, 2024, 2025], keyOf("a"), (p) => topArtists(p))).toEqual([
      { year: 2023, rank: 2, count: 1 },
      { year: 2024, rank: 1, count: 1 },
      { year: 2025, rank: null, count: 0 },
    ]);
  });
});

describe("firstAndLastPlay", () => {
  it("finds the earliest and latest dated play in any order", () => {
    const plays = [
      scrobble("A", "middle", "2022-01-01T10:00:00Z"),
      scrobble("A", "first", "2020-01-01T10:00:00Z"),
      scrobble("A", "undated", null),
      scrobble("A", "last", "2024-01-01T10:00:00Z"),
    ];

    const { first, last } = firstAndLastPlay(plays);
    expect([first?.track, last?.track]).toEqual(["first", "last"]);
    expect(firstAndLastPlay([])).toEqual({ first: null, last: null });
  });
});

describe("daysBetween", () => {
  it("counts whole UTC days", () => {
    expect(daysBetween(new Date("2024-01-01T23:00:00Z"), new Date("2024-01-02T01:00:00Z"))).toBe(1);
    expect(daysBetween(new Date("2024-01-01T01:00:00Z"), new Date("2024-01-01T23:00:00Z"))).toBe(0);
  });
});

describe("busiestDay", () => {
  it("returns the UTC day with the most plays, the earliest on a tie", () => {
    const plays = [
      scrobble("A", "x", "2024-05-02T23:30:00Z"),
      scrobble("A", "x", "2024-05-02T00:10:00Z"),
      scrobble("A", "x", "2024-05-01T12:00:00Z"),
      scrobble("A", "x", "2024-05-01T13:00:00Z"),
      scrobble("A", "x", null),
    ];

    expect(busiestDay(plays)).toEqual({ date: day("2024-05-01"), count: 2 });
    expect(busiestDay([])).toBeNull();
  });
});

describe("longestStreak", () => {
  it("finds the longest run of consecutive days, across a month boundary", () => {
    const plays = [
      scrobble("A", "x", "2024-01-30T10:00:00Z"),
      scrobble("A", "x", "2024-01-31T10:00:00Z"),
      scrobble("A", "x", "2024-01-31T11:00:00Z"),
      scrobble("A", "x", "2024-02-01T10:00:00Z"),
      scrobble("A", "x", "2024-02-03T10:00:00Z"),
      scrobble("A", "x", null),
    ];

    expect(longestStreak(plays)).toEqual({ days: 3, start: day("2024-01-30"), end: day("2024-02-01") });
  });

  it("is one day for a single play and null without dated plays", () => {
    expect(longestStreak([scrobble("A", "x", "2024-01-01T10:00:00Z")])?.days).toBe(1);
    expect(longestStreak([scrobble("A", "x", null)])).toBeNull();
  });
});

describe("countByWeekday", () => {
  it("counts per UTC weekday with Monday first", () => {
    const plays = [
      scrobble("A", "x", "2024-01-01T10:00:00Z"), // Monday
      scrobble("A", "x", "2024-01-07T23:59:00Z"), // Sunday
      scrobble("A", "x", "2024-01-08T00:00:00Z"), // Monday
      scrobble("A", "x", null),
    ];

    const counts = countByWeekday(plays);
    expect(counts.map((c) => c.count)).toEqual([2, 0, 0, 0, 0, 0, 1]);
    expect(counts[0].label).toBe("Mon");
  });
});

describe("favouriteTimeSlot", () => {
  it("returns the busiest part of the day with its share of dated plays", () => {
    const plays = [
      scrobble("A", "x", "2024-01-01T20:00:00Z"),
      scrobble("A", "x", "2024-01-02T21:00:00Z"),
      scrobble("A", "x", "2024-01-03T08:00:00Z"),
      scrobble("A", "x", "2024-01-04T09:00:00Z"),
      scrobble("A", "x", "2024-01-05T22:00:00Z"),
      scrobble("A", "x", null),
    ];

    expect(favouriteTimeSlot(plays)).toMatchObject({ slot: { id: "evening" }, count: 3, share: 0.6 });
    expect(favouriteTimeSlot([scrobble("A", "x", null)])).toBeNull();
  });
});

describe("detailStats", () => {
  const all = [
    scrobble("A", "new", "2025-06-02T10:00:00Z"),
    scrobble("B", "b1", "2025-06-01T10:00:00Z"),
    scrobble("B", "b2", "2025-05-01T10:00:00Z"),
    scrobble("A", "old", "2023-03-01T10:00:00Z"),
    scrobble("A", "older", "2023-03-02T10:00:00Z"),
    scrobble("A", "oldest", "2023-03-03T10:00:00Z"),
  ];
  const year2025 = { kind: "year", year: 2025 } as const;
  const subjectAll = filterByArtist(all, "A");
  const stats = detailStats({
    all,
    allInPeriod: filterByPeriod(all, year2025),
    subjectAll,
    subjectInPeriod: filterByPeriod(subjectAll, year2025),
    key: keyOf("A"),
    rank: topArtists,
  });

  it("keeps the timeline and the all-time rank on all time", () => {
    expect(stats.allTime).toMatchObject({ rank: 1, count: 4 });
    expect(stats.first?.track).toBe("old");
    expect(stats.years.map((y) => y.count)).toEqual([3, 0, 1]);
    expect(stats.yearRanks.map((y) => y.rank)).toEqual([1, null, 2]);
  });

  it("follows the period for the rank, share and records", () => {
    expect(stats.inPeriod).toMatchObject({ rank: 2, count: 1 });
    expect(stats.share).toBeCloseTo(1 / 3);
    expect(stats.longestStreak?.days).toBe(1);
    expect(stats.daysSinceLast).toBe(0);
  });
});
