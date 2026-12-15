import { describe, expect, it } from "vitest";
import { buildHref } from "./url";

describe("buildHref", () => {
  it.each([
    ["/artists", {}, "/artists"],
    ["/artists", { period: "all", page: 1 }, "/artists"],
    ["/artists", { period: "2024" }, "/artists?period=2024"],
    ["/artists", { page: 3 }, "/artists?page=3"],
    ["/songs", { period: "last12", page: 2 }, "/songs?period=last12&page=2"],
  ])("%s with %j → %s", (path, params, expected) => {
    expect(buildHref(path, params)).toBe(expected);
  });
});
