import { describe, expect, it } from "vitest";
import { periodTest } from "../period";
import { at, newestFirst, scrobble } from "../testing";
import { comebacks, longestRepeat, milestones } from "./records";

const always = () => true;
const inYear = (year: number) => periodTest({ kind: "year", year }, 0);

describe("longestRepeat", () => {
  const play = (track: string, minute: number, artist = "A") =>
    scrobble(artist, track, `2025-01-01T10:0${minute}:00Z`);

  it("finds the longest run of the same song, whatever the case, and when it began", () => {
    const plays = newestFirst([play("x", 0), play("y", 1), play("Y", 2), play("y", 3), play("x", 4), play("x", 5)]);
    expect(longestRepeat(plays)).toEqual({
      artist: "A",
      track: "y",
      count: 3,
      start: new Date("2025-01-01T10:01:00Z"),
    });
  });

  it("does not join the same title by another artist", () => {
    expect(longestRepeat(newestFirst([play("x", 0, "A"), play("x", 1, "B")]))).toBeNull();
  });

  it("is null without dated plays", () => {
    expect(longestRepeat([])).toBeNull();
    expect(longestRepeat([scrobble("A", "x", null), scrobble("A", "x", null)])).toBeNull();
  });
});

describe("milestones", () => {
  const all = newestFirst(
    at("Old", "2024-01-01T00:00:00Z", 999),
    at("Thousandth", "2025-01-01T00:00:00Z"),
    at("Undated", null, 50),
  );

  it("numbers dated plays from the oldest", () => {
    expect(milestones(all, always).map((m) => [m.number, m.play.artist])).toEqual([
      [1, "Old"],
      [1000, "Thousandth"],
    ]);
  });

  it("keeps the all-time number inside a period", () => {
    expect(milestones(all, inYear(2025)).map((m) => m.number)).toEqual([1000]);
    expect(milestones(all, inYear(2023))).toEqual([]);
  });

  it("continues with 5.000, 10.000 and every 25.000", () => {
    const many = at("A", "2024-01-01T00:00:00Z", 50_000);
    expect(milestones(many, always).map((m) => m.number)).toEqual([1, 1000, 5000, 10_000, 25_000, 50_000]);
  });
});

describe("comebacks", () => {
  it("needs a gap of 365 days, 10 plays from the return on, and 50 plays in total", () => {
    const back = (artist: string, before: number, to: string, after: number) => [
      ...at(artist, "2020-01-01T00:00:00Z", before),
      ...at(artist, to, after),
    ];
    const all = newestFirst(
      back("Yes", 40, "2020-12-31T00:00:00Z", 10), // 365 days: 2020 is a leap year
      back("Too short", 40, "2020-12-30T00:00:00Z", 10),
      back("One visit", 60, "2022-01-01T00:00:00Z", 9),
      back("Too few", 39, "2022-01-01T00:00:00Z", 10),
    );
    expect(comebacks(all, always)).toEqual([
      expect.objectContaining({
        label: "Yes",
        days: 365,
        from: new Date("2020-01-01T00:00:00Z"),
        to: new Date("2020-12-31T00:00:00Z"),
      }),
    ]);
  });

  it("shows each artist's longest gap that ended in the period", () => {
    const all = newestFirst(
      at("A", "2010-01-01T00:00:00Z", 30),
      at("A", "2015-01-01T00:00:00Z", 30),
      at("A", "2017-01-01T00:00:00Z", 30),
    );
    const years = (inPeriod: Parameters<typeof comebacks>[1]) =>
      comebacks(all, inPeriod).map((c) => c.to.getUTCFullYear());
    expect(years(always)).toEqual([2015]);
    expect(years(inYear(2017))).toEqual([2017]);
    expect(years(inYear(2016))).toEqual([]);
  });

  it("lists the longest first, up to the limit", () => {
    const all = newestFirst(
      at("Short", "2018-01-01T00:00:00Z", 30),
      at("Long", "2015-01-01T00:00:00Z", 30),
      at("Short", "2020-01-01T00:00:00Z", 30),
      at("Long", "2020-01-01T00:00:00Z", 30),
    );
    expect(comebacks(all, always).map((c) => c.label)).toEqual(["Long", "Short"]);
    expect(comebacks(all, always, 1)).toHaveLength(1);
  });

  it("returns nothing without dated plays", () => {
    expect(comebacks(at("A", null, 60), always)).toEqual([]);
  });
});
