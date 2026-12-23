import { describe, expect, it } from "vitest";
import { buildGenreIndex, correctionErrors, mainGenre, needsLookup } from "./genres";
import { parseGenre } from "./groups";
import { groupOf } from "./table";

describe("mainGenre", () => {
  it.each([
    ["adds up the genres of a group", { "indie rock": 2, "indie pop": 2, pop: 3 }, "Indie & Alternative"],
    ["gives a tie to the group of the biggest single genre", { house: 1, techno: 2, rock: 3 }, "Rock"],
    ["then to the first group in the list", { rock: 2, pop: 2 }, "Pop"],
    ["skips genres without a group", { comedy: 9, folk: 1 }, "Folk"],
    ["skips names it does not know", { "brand new genre": 9, folk: 1 }, "Folk"],
    ["is Unknown without a usable genre", { comedy: 9 }, "Unknown"],
    ["is Unknown without genres", {}, "Unknown"],
  ])("%s", (_, genres, expected) => {
    expect(mainGenre(genres)).toBe(expected);
  });

  it("does not sort genres by parts of their name", () => {
    expect(groupOf("reggaeton")).toBe("Latin & World");
    expect(groupOf("dance-punk")).toBe("Indie & Alternative");
    expect(groupOf("comedy")).toBeNull();
    expect(groupOf("seen live")).toBeUndefined();
  });
});

describe("buildGenreIndex", () => {
  const site = {
    radiohead: { genres: { "art rock": 30, "alternative rock": 43 } },
    abel: { checked: "2026-12-23" },
  };

  it("finds an artist whatever the case, with the biggest genres first", () => {
    const index = buildGenreIndex([site], {});
    expect(index.genreOf("RADIOHEAD")).toBe("Indie & Alternative");
    expect(index.labelsOf("Radiohead")).toEqual(["alternative rock", "art rock"]);
  });

  it("shows at most five labels", () => {
    const genres = { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6 };
    expect(buildGenreIndex([{ x: { genres } }], {}).labelsOf("X")).toEqual(["f", "e", "d", "c", "b"]);
  });

  it.each(["Abel", "Nobody", "constructor", "__proto__"])("is Unknown for %s", (name) => {
    const index = buildGenreIndex([site], {});
    expect(index.genreOf(name)).toBe("Unknown");
    expect(index.labelsOf(name)).toEqual([]);
  });

  it("lets a found genre win over nothing found, in either order", () => {
    const found = { abel: { genres: { "hip hop": 1 } } };
    expect(buildGenreIndex([site, found], {}).genreOf("Abel")).toBe("Hip-hop");
    expect(buildGenreIndex([found, site], {}).genreOf("Abel")).toBe("Hip-hop");
  });

  it("lets a correction win, keeping the found labels unless it has its own", () => {
    const index = buildGenreIndex([site], { RadioHead: { genre: "rock" }, Abel: { genre: "Hip-hop", labels: ["nederhop"] } });
    expect(index.genreOf("Radiohead")).toBe("Rock");
    expect(index.labelsOf("Radiohead")).toEqual(["alternative rock", "art rock"]);
    expect(index.genreOf("abel")).toBe("Hip-hop");
    expect(index.labelsOf("abel")).toEqual(["nederhop"]);
  });

  it("survives a correction written in the wrong shape, and says so", () => {
    const corrections = { Abel: "Hip-hop", Radiohead: {}, "The xx": null } as never;
    expect(buildGenreIndex([site], corrections).genreOf("Abel")).toBe("Unknown");
    expect(correctionErrors(corrections)).toHaveLength(3);
  });

  it("ignores a correction with a genre that does not exist, and says so", () => {
    const corrections = { Radiohead: { genre: "Rok" }, Abel: { genre: "Hip-hop" } };
    expect(buildGenreIndex([site], corrections).genreOf("Radiohead")).toBe("Indie & Alternative");
    expect(correctionErrors(corrections)).toEqual([expect.stringMatching(/Radiohead.*Rok/)]);
  });
});

describe("needsLookup", () => {
  it("looks up what was never looked up, once", () => {
    expect(needsLookup(undefined, "2026-12-23", false)).toBe(true);
    expect(needsLookup({ genres: { pop: 1 } }, "2030-01-01", true)).toBe(false);
  });

  it("tries nothing found again after 90 days, only when asked", () => {
    expect(needsLookup({ checked: "2026-01-01" }, "2026-03-31", true)).toBe(false);
    expect(needsLookup({ checked: "2026-01-01" }, "2026-04-01", true)).toBe(true);
    expect(needsLookup({ checked: "2026-01-01" }, "2026-04-01", false)).toBe(false);
  });
});

describe("needsLookup with an artist ID", () => {
  it("tries again at once when nothing was found without the ID", () => {
    expect(needsLookup({ checked: "2026-12-22" }, "2026-12-23", false, true)).toBe(true);
    expect(needsLookup({ checked: "2026-12-22", byId: true }, "2026-12-23", false, true)).toBe(false);
    expect(needsLookup({ genres: { pop: 1 } }, "2026-12-23", false, true)).toBe(false);
  });
});

describe("parseGenre", () => {
  it.each([
    ["pop", "Pop"],
    ["r&b & SOUL", "R&B & Soul"],
    ["unknown", "Unknown"],
    ["", null],
    ["Polka", null],
  ])("reads %j as %j", (value, expected) => {
    expect(parseGenre(value)).toBe(expected);
  });
});
