import { expect, it } from "vitest";
import { albumData, artistData } from "./detailData";
import { scrobble } from "./testing";

const all = [
  scrobble("Current", "x", "2026-12-17T10:00:00Z", "Now"),
  scrobble("Papa Roach", "y", "2024-03-13T10:00:00Z", "Infest"),
  scrobble("Papa Roach", "z", "2023-06-01T10:00:00Z", "Infest"),
];

it("counts the last 12 months back from the newest play in the export, not of the artist", () => {
  expect(artistData(all, "Papa Roach", { period: "last12" })?.subjectInPeriod).toEqual([]);
  expect(artistData(all, "Current", { period: "last12" })?.subjectInPeriod).toHaveLength(1);
});

it("does the same for an album", () => {
  expect(albumData(all, "Papa Roach", "Infest", { period: "last12" })?.subjectInPeriod).toEqual([]);
});
