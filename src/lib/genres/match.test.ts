import { describe, expect, it } from "vitest";
import { pickArtist, type SearchArtist } from "./match";

const artist = (name: string, tags: string[] = [], aliases: string[] = []): SearchArtist => ({
  name,
  tags: tags.map((tag) => ({ name: tag, count: 1 })),
  aliases: aliases.map((alias) => ({ name: alias })),
});

describe("pickArtist", () => {
  it("takes the only artist with the same name", () => {
    expect(pickArtist("HAIM", [artist("HAIM", ["pop rock"]), artist("Haim Saban", ["pop"])])?.name).toBe("HAIM");
  });

  it("takes the only one with genres when several artists share the name", () => {
    const [duo, other, third] = [artist("Disclosure", ["house"]), artist("Disclosure"), artist("Disclosure", ["ben arp"])];
    expect(pickArtist("Disclosure", [other, duo, third])).toBe(duo);
  });

  it("does not choose between artists that all lack genres, or that all have them", () => {
    expect(pickArtist("Abel", [artist("Abel"), artist("Abel"), artist("Abel")])).toBeNull();
    expect(pickArtist("Nirvana", [artist("Nirvana", ["grunge"]), artist("Nirvana", ["psychedelic pop"])])).toBeNull();
  });

  it("finds an artist by an earlier name", () => {
    expect(pickArtist("Kanye West", [artist("Ye", ["hip hop"], ["Kanye West"])])?.name).toBe("Ye");
  });

  it.each([
    ["D'Angelo", "D’Angelo"],
    ["alt-J", "alt‐J"],
    ['Johnny "Guitar" Watson', "Johnny “Guitar” Watson"],
    ["the xx", "The xx"],
  ])("treats %s and %s as the same name", (played, found) => {
    expect(pickArtist(played, [artist(found)])?.name).toBe(found);
  });

  it("does not take a name that only looks alike", () => {
    expect(pickArtist("HAIM", [artist("Haïm", ["raï"])])).toBeNull();
    expect(pickArtist("Drake", [artist("Nick Drake", ["folk"])])).toBeNull();
  });
});
