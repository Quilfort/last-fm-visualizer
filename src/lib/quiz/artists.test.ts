import { describe, expect, it } from "vitest";
import { at } from "../scrobbles/testing";
import { artistNames, findArtist, normalizeName, searchArtists } from "./artists";

const names = ["Beyoncé", "Big Thief", "Radiohead", "The Radio Dept.", "Thievery Corporation", "TV on the Radio"];

describe("artistNames", () => {
  it("lists every artist once, in alphabetical order", () => {
    expect(artistNames([...at("The xx", null, 3), ...at("Abel", null), ...at("the XX", null)])).toEqual(["Abel", "The xx"]);
  });
});

describe("searchArtists", () => {
  it("puts names that start with the text first, then a word that does, then the rest", () => {
    expect(searchArtists(names, "radio")).toEqual(["Radiohead", "The Radio Dept.", "TV on the Radio"]);
    expect(searchArtists(names, "thie")).toEqual(["Thievery Corporation", "Big Thief"]);
    expect(searchArtists(names, "head")).toEqual(["Radiohead"]);
  });

  it("puts the exact name first", () => {
    expect(searchArtists(["Abel Tasman", "Abel"], "abel")[0]).toBe("Abel");
  });

  it("ignores capitals, accents and spaces around the text", () => {
    expect(searchArtists(names, " BEYONCE ")).toEqual(["Beyoncé"]);
  });

  it("gives nothing for an empty text and stops at the limit", () => {
    expect(searchArtists(names, "  ")).toEqual([]);
    expect(searchArtists(names, "e", 2)).toHaveLength(2);
  });
});

describe("findArtist", () => {
  it("only accepts the full name of an artist in the list", () => {
    expect(findArtist(names, "beyonce")).toBe("Beyoncé");
    expect(findArtist(names, "Radio")).toBeNull();
    expect(findArtist(names, "Nickelback")).toBeNull();
    expect(findArtist(names, "")).toBeNull();
  });

  it("prefers the spelling with the same accents", () => {
    expect(findArtist(["Tiesto", "Tiësto"], "tiësto")).toBe("Tiësto");
  });
});

describe("normalizeName", () => {
  it("keeps names that have no Latin letters", () => {
    expect(normalizeName("坂本龍一")).toBe("坂本龍一");
    expect(normalizeName("!!!")).toBe("!!!");
  });
});
