import { describe, expect, it } from "vitest";
import { countByHour, peakHour } from "./stats/byHour";
import { scrobble } from "./testing";
import { filterByHours, TIME_SLOTS, topArtistsByTimeOfDay, topSongsByTimeOfDay } from "./timeOfDay";

describe("filterByHours", () => {
  it("includes the start hour and excludes the end hour (UTC)", () => {
    const plays = [
      scrobble("A", "05:59", "2024-01-01T05:59:00Z"),
      scrobble("A", "06:00", "2024-01-01T06:00:00Z"),
      scrobble("A", "11:59", "2024-01-01T11:59:00Z"),
      scrobble("A", "12:00", "2024-01-01T12:00:00Z"),
      scrobble("A", "undated", null),
    ];

    expect(filterByHours(plays, 6, 12).map((s) => s.track)).toEqual(["06:00", "11:59"]);
  });
});

describe("TIME_SLOTS", () => {
  it("covers every hour of the day exactly once", () => {
    const covered = TIME_SLOTS.flatMap(({ startHour, endHour }) =>
      Array.from({ length: endHour - startHour }, (_, i) => startHour + i),
    ).sort((a, b) => a - b);

    expect(covered).toEqual(Array.from({ length: 24 }, (_, hour) => hour));
  });
});

describe("topArtistsByTimeOfDay", () => {
  it("ranks artists separately for each slot", () => {
    const plays = [
      scrobble("Morning Person", "a", "2024-01-01T07:00:00Z"),
      scrobble("Morning Person", "b", "2024-01-02T08:00:00Z"),
      scrobble("Night Owl", "c", "2024-01-01T02:00:00Z"),
    ];

    const bySlot = Object.fromEntries(
      topArtistsByTimeOfDay(plays).map(({ slot, totalPlays, items }) => [
        slot.id,
        { totalPlays, top: items[0]?.label },
      ]),
    );

    expect(bySlot).toEqual({
      morning: { totalPlays: 2, top: "Morning Person" },
      afternoon: { totalPlays: 0, top: undefined },
      evening: { totalPlays: 0, top: undefined },
      night: { totalPlays: 1, top: "Night Owl" },
    });
  });
});

describe("countByHour", () => {
  it("returns 24 buckets and skips undated plays", () => {
    const result = countByHour([scrobble("A", "a", "2024-01-01T23:30:00Z"), scrobble("A", "b", null)]);

    expect(result).toHaveLength(24);
    expect(result[23]).toEqual({ hour: 23, count: 1 });
    expect(result.reduce((sum, b) => sum + b.count, 0)).toBe(1);
  });
});

describe("topSongsByTimeOfDay", () => {
  it("ranks songs per slot and respects the limit", () => {
    const plays = [
      scrobble("A", "Sunrise", "2024-01-01T07:00:00Z"),
      scrobble("A", "Sunrise", "2024-01-02T07:00:00Z"),
      scrobble("B", "Coffee", "2024-01-02T08:00:00Z"),
    ];

    const morning = topSongsByTimeOfDay(plays, 1).find(({ slot }) => slot.id === "morning")!;

    expect(morning.items).toEqual([expect.objectContaining({ label: "Sunrise", sublabel: "A", count: 2 })]);
  });
});

describe("peakHour", () => {
  it("returns the busiest hour", () => {
    const plays = [
      scrobble("A", "a", "2024-01-01T08:10:00Z"),
      scrobble("A", "b", "2024-01-01T08:40:00Z"),
      scrobble("A", "c", "2024-01-01T21:00:00Z"),
    ];

    expect(peakHour(countByHour(plays))).toEqual({ hour: 8, count: 2 });
  });

  it("returns null when there are no dated plays", () => {
    expect(peakHour(countByHour([scrobble("A", "a", null)]))).toBeNull();
  });
});
