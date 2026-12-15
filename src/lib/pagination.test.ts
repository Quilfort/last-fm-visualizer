import { describe, expect, it } from "vitest";
import { pageWindow, paginate, parsePage } from "./pagination";

describe("parsePage", () => {
  it.each([
    [undefined, 1],
    ["3", 3],
    ["0", 1],
    ["-2", 1],
    ["1.5", 1],
    ["abc", 1],
    [["4", "5"], 4],
  ])("parses %j as %i", (input, expected) => {
    expect(parsePage(input)).toBe(expected);
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 12 }, (_, i) => i + 1);

  it("returns the requested page", () => {
    expect(paginate(items, 2, 5)).toEqual({ items: [6, 7, 8, 9, 10], page: 2, totalPages: 3, totalItems: 12 });
  });

  it("returns a shorter last page", () => {
    expect(paginate(items, 3, 5).items).toEqual([11, 12]);
  });

  it("clamps a page past the end to the last page", () => {
    expect(paginate(items, 99, 5).page).toBe(3);
  });

  it("has one empty page for an empty list", () => {
    expect(paginate([], 1, 5)).toEqual({ items: [], page: 1, totalPages: 1, totalItems: 0 });
  });
});

describe("pageWindow", () => {
  it("shows every page when there are few", () => {
    expect(pageWindow(2, 4)).toEqual([1, 2, 3, 4]);
  });

  it("keeps first, last and the pages around the current one", () => {
    expect(pageWindow(6, 20)).toEqual([1, "gap", 4, 5, 6, 7, 8, "gap", 20]);
  });

  it("has no gap at the start when the current page is near it", () => {
    expect(pageWindow(1, 20)).toEqual([1, 2, 3, "gap", 20]);
  });
});
