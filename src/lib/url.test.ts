import { describe, expect, it } from "vitest";
import { albumHref, artistHref, buildHref, firstParam, parseList } from "./url";

describe("buildHref", () => {
  it.each([
    ["/artists", {}, "/artists"],
    ["/artists", { period: "all", page: 1 }, "/artists"],
    ["/artists", { period: "2024" }, "/artists?period=2024"],
    ["/artists", { page: 3 }, "/artists?page=3"],
    ["/songs", { period: "last12", page: 2 }, "/songs?period=last12&page=2"],
    ["/artist", { list: "songs" as const }, "/artist"],
    ["/artist", { period: "2024", list: "history" as const, page: 2 }, "/artist?period=2024&list=history&page=2"],
  ])("%s with %j → %s", (path, params, expected) => {
    expect(buildHref(path, params)).toBe(expected);
  });
});

describe("artistHref / albumHref", () => {
  it.each(["AC/DC", "100%", "Who?", "#1 Hits", "Sigur Rós", "..", "Mr. Oizo", "A & B=C"])(
    "puts %j in the query so it reads back unchanged",
    (name) => {
      const url = new URL(artistHref(name, { period: "2024" }), "http://x");
      expect(url.pathname).toBe("/artist");
      expect(url.searchParams.get("name")).toBe(name);
      expect(url.searchParams.get("period")).toBe("2024");
    },
  );

  it("builds artist and album links with the names first and the view state after", () => {
    expect(artistHref("AC/DC", { period: "2024" })).toBe("/artist?name=AC%2FDC&period=2024");
    expect(albumHref("Radiohead", "OK Computer")).toBe("/album?artist=Radiohead&album=OK+Computer");
    expect(albumHref("A", "B", { list: "history", page: 2 })).toBe("/album?artist=A&album=B&list=history&page=2");
  });
});

describe("firstParam", () => {
  it.each([
    [undefined, ""],
    ["Bon Iver", "Bon Iver"],
    [["a", "b"], "a"],
  ])("reads %j as %j", (input, expected) => {
    expect(firstParam(input)).toBe(expected);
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
