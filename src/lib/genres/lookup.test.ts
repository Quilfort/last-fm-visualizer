import { describe, expect, it } from "vitest";
import { scrobble } from "@/lib/scrobbles/testing";
import type { GenreStore } from "./genres";
import { artistsToLookUp, lookUpGenres, type LookupArtist, type LookupOptions } from "./lookup";

const artist = (name: string, more: Partial<LookupArtist> = {}): LookupArtist => ({
  key: name.toLowerCase(),
  name,
  plays: 10,
  ...more,
});

const tag = (name: string, count = 1, genre = true) => ({ tag: name, count, ...(genre && { genre_mbid: "g" }) });

/** Runs a lookup against a fake web; time only passes in `sleep`. */
async function run(
  artists: LookupArtist[],
  answer: (url: URL) => unknown,
  options: Partial<LookupOptions> = {},
) {
  const urls: URL[] = [];
  const found: GenreStore = {};
  let clock = 0;
  const result = await lookUpGenres(artists, {
    fetch: async (input) => {
      const url = new URL(String(input));
      urls.push(url);
      const body = answer(url);
      return body instanceof Response ? body : Response.json(body);
    },
    now: () => clock,
    sleep: async (ms) => {
      clock += ms;
    },
    today: "2026-12-23",
    onFound: (results) => void Object.assign(found, results),
    ...options,
  });
  return { ...result, urls, found, elapsed: clock };
}

const busy = () => new Response("busy", { status: 503 });
const isSearch = (url: URL) => url.host === "musicbrainz.org";

describe("artistsToLookUp", () => {
  it("lists every artist once, most played first, with its IDs", () => {
    const plays = [scrobble("A", "1"), scrobble("B", "1"), scrobble("b", "2")];
    expect(artistsToLookUp(plays, new Map([["b", { artistId: "id-b" }]]))).toEqual([
      { key: "b", name: "B", plays: 2, artistId: "id-b" },
      { key: "a", name: "A", plays: 1 },
    ]);
  });
});

describe("lookUpGenres with an artist ID", () => {
  it("asks for 100 artists at a time", async () => {
    const artists = Array.from({ length: 150 }, (_, i) => artist(`a${i}`, { artistId: `id${i}` }));
    const { urls, found } = await run(artists, (url) =>
      url.searchParams
        .get("artist_mbids")!
        .split(",")
        .map((id) => ({ artist_mbid: id, tag: { artist: [tag("pop")] } })),
    );
    expect(urls.map((url) => url.searchParams.get("artist_mbids")!.split(",").length)).toEqual([100, 50]);
    expect(Object.keys(found)).toHaveLength(150);
    // Longer URLs than about 4,000 characters are refused by ListenBrainz.
    expect(urls[0].href).toContain("id0,id1,");
  });

  it("keeps only real genres with votes", async () => {
    const { found } = await run([artist("Eminem", { artistId: "e" })], () => [
      { artist_mbid: "e", tag: { artist: [tag("hip hop", 39), tag("rapper", 4, false), tag("trap", 0)] } },
    ]);
    expect(found).toEqual({ eminem: { genres: { "hip hop": 39 } } });
  });

  it("stores nothing found for an artist that has no genres there", async () => {
    const { found, urls } = await run([artist("Francis", { artistId: "f" })], () => [
      { artist_mbid: "f", tag: { artist: [tag("seen live", 1, false)] } },
    ]);
    expect(found).toEqual({ francis: { checked: "2026-12-23", byId: true } });
    expect(urls).toHaveLength(1);
  });

  it("settles an artist with an ID that is gone and too few plays to search for", async () => {
    const { found, urls } = await run([artist("Gone", { artistId: "g", plays: 1 })], () => [], { minPlaysForSearch: 5 });
    expect(found).toEqual({ gone: { checked: "2026-12-23", byId: true } });
    expect(urls).toHaveLength(1);
  });

  it("goes on with the next group when one is refused", async () => {
    const artists = Array.from({ length: 150 }, (_, i) => artist(`a${i}`, { artistId: `id${i}` }));
    const { found } = await run(artists, (url) => {
      if (isSearch(url)) return { artists: [] };
      const ids = url.searchParams.get("artist_mbids")!.split(",");
      if (ids.includes("id0")) return new Response("bad id", { status: 400 });
      return ids.map((id) => ({ artist_mbid: id, tag: { artist: [tag("pop")] } }));
    });
    expect(found.a149).toEqual({ genres: { pop: 1 } });
    expect(Object.keys(found)).toHaveLength(150);
  });
});

describe("lookUpGenres with only a song ID", () => {
  const song = (names: string[]) => ({
    s: { artist: { artists: names.map((name) => ({ name })) }, tag: { artist: [tag("hip hop", 5)] } },
  });

  it("uses the genres of the song's artist", async () => {
    const { found, urls } = await run([artist("Kanye West", { songId: "s" })], () => song(["Kanye West"]));
    expect(found).toEqual({ "kanye west": { genres: { "hip hop": 5 } } });
    expect(urls).toHaveLength(1);
  });

  it("searches by name instead when the song has more artists", async () => {
    const { found } = await run([artist("Drake", { songId: "s" })], (url) =>
      isSearch(url) ? { artists: [{ name: "Drake", tags: [{ name: "trap", count: 3 }] }] } : song(["Drake", "Rihanna"]),
    );
    expect(found).toEqual({ drake: { genres: { trap: 3 } } });
  });
});

describe("lookUpGenres when ListenBrainz is down", () => {
  it("stops asking it, stores nothing, and still searches the others by name", async () => {
    const byId = Array.from({ length: 300 }, (_, i) => artist(`a${i}`, { artistId: `id${i}` }));
    const { found, failed, urls } = await run([...byId, artist("B")], (url) => (isSearch(url) ? { artists: [] } : busy()));
    expect(found).toEqual({ b: { checked: "2026-12-23" } });
    expect(failed).toBe(300);
    expect(urls.filter((url) => !isSearch(url))).toHaveLength(6);
  });
});

describe("lookUpGenres by name", () => {
  const nothing = () => ({ artists: [] });

  it("searches one artist per second", async () => {
    const { urls, elapsed } = await run([artist("A"), artist("B"), artist("C")], nothing);
    expect(urls).toHaveLength(3);
    expect(elapsed).toBeGreaterThanOrEqual(2000);
  });

  it("escapes what means something in a search", async () => {
    const { urls } = await run([artist('A"B\\C')], nothing);
    expect(urls[0].searchParams.get("query")).toBe('artist:"A\\"B\\\\C" OR alias:"A\\"B\\\\C"');
  });

  it("leaves out artists with too few plays", async () => {
    const { urls, found } = await run([artist("A", { plays: 4 }), artist("B", { plays: 5 })], nothing, {
      minPlaysForSearch: 5,
    });
    expect(urls).toHaveLength(1);
    expect(found).toEqual({ b: { checked: "2026-12-23" } });
  });

  it("tries again when the service is busy", async () => {
    let calls = 0;
    const { found, failed } = await run([artist("A")], () => (++calls < 3 ? busy() : nothing()));
    expect(found).toEqual({ a: { checked: "2026-12-23" } });
    expect(failed).toBe(0);
  });

  it("stores nothing for artists it could not ask about, and gives up when the service stays down", async () => {
    const artists = Array.from({ length: 20 }, (_, i) => artist(`a${i}`));
    const { found, failed, urls } = await run(artists, busy);
    expect(found).toEqual({});
    expect(failed).toBe(20);
    expect(new Set(urls.map(String)).size).toBe(5);
  });
});

describe("lookUpGenres and time", () => {
  it("starts nothing after the deadline and keeps what it found", async () => {
    const { found, urls } = await run([artist("A"), artist("B"), artist("C")], () => ({ artists: [] }), {
      deadline: 1500,
    });
    expect(urls).toHaveLength(2);
    expect(Object.keys(found)).toEqual(["a", "b"]);
  });

  it("stops when it is aborted, without reporting the answer that was under way", async () => {
    const controller = new AbortController();
    const { found, urls } = await run(
      [artist("A"), artist("B")],
      () => {
        controller.abort();
        return { artists: [] };
      },
      { signal: controller.signal },
    );
    expect(urls).toHaveLength(1);
    expect(found).toEqual({});
  });

  it("waits when ListenBrainz says the limit is reached", async () => {
    const artists = Array.from({ length: 150 }, (_, i) => artist(`a${i}`, { artistId: `id${i}` }));
    const { elapsed } = await run(artists, () =>
      Response.json([], { headers: { "x-ratelimit-remaining": "0", "x-ratelimit-reset-in": "7" } }),
      { minPlaysForSearch: 100 },
    );
    expect(elapsed).toBeGreaterThanOrEqual(7000);
  });
});
