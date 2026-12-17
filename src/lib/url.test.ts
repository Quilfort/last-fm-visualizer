import { describe, expect, it } from "vitest";
import { albumHref, artistHref, buildHref, parseList, toSegment } from "./url";

describe("buildHref", () => {
  it.each([
    ["/artists", {}, "/artists"],
    ["/artists", { period: "all", page: 1 }, "/artists"],
    ["/artists", { period: "2024" }, "/artists?period=2024"],
    ["/artists", { page: 3 }, "/artists?page=3"],
    ["/songs", { period: "last12", page: 2 }, "/songs?period=last12&page=2"],
    ["/artists/A", { list: "songs" as const }, "/artists/A"],
    ["/artists/A", { period: "2024", list: "history" as const, page: 2 }, "/artists/A?period=2024&list=history&page=2"],
  ])("%s with %j → %s", (path, params, expected) => {
    expect(buildHref(path, params)).toBe(expected);
  });
});

describe("artistHref / albumHref", () => {
  it.each(["AC/DC", "100%", "Who?", "#1 Hits", "Sigur Rós", "..", "Mr. Oizo"])(
    "turns %j into one path segment that decodes back to the name",
    (name) => {
      const segment = toSegment(name);
      expect(segment).not.toMatch(/[/?#.]/);
      expect(decodeURIComponent(segment)).toBe(name);
    },
  );

  it("builds artist and album links with the view state", () => {
    expect(artistHref("AC/DC", { period: "2024" })).toBe("/artists/AC%2FDC?period=2024");
    expect(albumHref("Radiohead", "OK Computer")).toBe("/albums/Radiohead/OK%20Computer");
  });
});

describe("parseList", () => {
  it.each([
    [undefined, "songs"],
    ["history", "history"],
    ["nonsense", "songs"],
    [["history", "songs"], "history"],
  ])("parses %j as %s", (input, expected) => {
    expect(parseList(input)).toBe(expected);
  });
});
