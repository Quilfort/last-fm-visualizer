import { describe, expect, it } from "vitest";
import { isActive, NAV_ITEMS } from "./navigation";

const item = (href: string) => NAV_ITEMS.find((i) => i.href === href)!;

describe("isActive", () => {
  it("marks Home only on the homepage", () => {
    expect(isActive(item("/"), "/")).toBe(true);
    expect(isActive(item("/"), "/artists")).toBe(false);
  });

  it("marks a section on its own page and on pages below it", () => {
    expect(isActive(item("/artists"), "/artists")).toBe(true);
    expect(isActive(item("/artists"), "/artists/bon-iver")).toBe(true);
  });

  it("marks Artists and Albums on their detail pages", () => {
    expect(isActive(item("/artists"), "/artist")).toBe(true);
    expect(isActive(item("/albums"), "/album")).toBe(true);
    expect(isActive(item("/artists"), "/album")).toBe(false);
  });

  it("marks Genres on the page of a genre", () => {
    expect(isActive(item("/genres"), "/genre")).toBe(true);
  });

  it("does not match a section that merely starts with the same letters", () => {
    expect(isActive(item("/albums"), "/albums-extra")).toBe(false);
  });
});
