// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { GenreStore } from "@/lib/genres/genres";
import type { LookupArtist, LookupOptions } from "@/lib/genres/lookup";
import { at } from "@/lib/scrobbles/testing";

const { cache, lookups } = vi.hoisted(() => ({
  cache: { genres: {} as GenreStore },
  lookups: [] as { artists: LookupArtist[]; options: LookupOptions; finish: () => void }[],
}));

vi.mock("@/lib/scrobbles/store", () => ({
  loadUpload: async () => null,
  saveUpload: async () => undefined,
  clearUpload: async () => undefined,
  loadGenreCache: async () => cache.genres,
  saveGenreCache: async (genres: GenreStore) => void (cache.genres = genres),
}));

// The lookup itself has its own tests; here it waits until a test answers.
vi.mock("@/lib/genres/lookup", async (original) => ({
  ...(await original<typeof import("@/lib/genres/lookup")>()),
  lookUpGenres: (artists: LookupArtist[], options: LookupOptions) =>
    new Promise((resolve) => lookups.push({ artists, options, finish: () => resolve({ failed: 0 }) })),
}));

const DEMO_CSV = [
  "uts,utc_time,artist,artist_mbid,album,album_mbid,track,track_mbid",
  '"1700000000","14 Nov 2023, 22:13","Demo artist","","Demo album","","Demo song",""',
].join("\n");
const SITE_GENRES = { artists: { radiohead: { genres: { "art rock": 1 } } }, corrections: { Abel: { genre: "Hip-hop" } } };

let root: Root;
let genres: ReturnType<typeof import("./GenresProvider").useGenres>;
let scrobbles: ReturnType<typeof import("./ScrobblesProvider").useScrobbles>;

const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 120)));

async function start(genresResponse: () => Response) {
  vi.stubGlobal("fetch", async (url: string) => (url.endsWith("genres.json") ? genresResponse() : new Response(DEMO_CSV)));
  vi.resetModules();
  const { ScrobblesProvider, useScrobbles } = await import("./ScrobblesProvider");
  const { GenresProvider, useGenres } = await import("./GenresProvider");
  function Probe() {
    const [a, b] = [useGenres(), useScrobbles()];
    genres = a;
    scrobbles = b;
    return null;
  }
  root = createRoot(document.createElement("div"));
  await act(async () =>
    root.render(createElement(ScrobblesProvider, null, createElement(GenresProvider, null, createElement(Probe)))),
  );
  await settle();
}

const genreOf = (artist: string) => (genres.status === "ready" ? genres.index.genreOf(artist) : genres.status);

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  cache.genres = {};
  lookups.length = 0;
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

const played = (...names: string[]) => names.flatMap((name) => at(name, "2024-01-01T00:00:00Z", 5));

test("knows the site's genres and corrections, and looks nothing up for the demo", async () => {
  await start(() => Response.json(SITE_GENRES));
  expect(genreOf("Radiohead")).toBe("Rock");
  expect(genreOf("Abel")).toBe("Hip-hop");
  expect(genreOf("Demo artist")).toBe("Unknown");
  expect(lookups).toHaveLength(0);
});

test("says so when the genres can't be loaded", async () => {
  await start(() => new Response("", { status: 404 }));
  expect(genres.status).toBe("error");
});

test("looks up only the uploaded artists that nobody knows, and keeps what it finds", async () => {
  cache.genres = { cached: { genres: { house: 1 } } };
  await start(() => Response.json(SITE_GENRES));
  await act(() => scrobbles.applyUpload("mine.csv", played("Radiohead", "Abel", "Cached", "New one")));
  await settle();
  expect(genreOf("Cached")).toBe("Electronic");
  expect(lookups.map(({ artists }) => artists.map((a) => a.name))).toEqual([["New one"]]);
  expect(genres).toMatchObject({ progress: { done: 0, total: 1 } });

  await act(async () => {
    lookups[0].options.onFound({ "new one": { genres: { soul: 2 } } });
    lookups[0].finish();
  });
  await settle();
  expect(genreOf("New one")).toBe("R&B & Soul");
  expect(genres).toMatchObject({ progress: null });
  expect(cache.genres).toEqual({ cached: { genres: { house: 1 } }, "new one": { genres: { soul: 2 } } });
});

test("shows and keeps what it found while the lookup is still waiting for more", async () => {
  await start(() => Response.json(SITE_GENRES));
  await act(() => scrobbles.applyUpload("mine.csv", played("New one", "Slow one")));
  await settle();
  await act(async () => lookups[0].options.onFound({ "new one": { genres: { soul: 2 } } }));
  await act(() => new Promise((resolve) => setTimeout(resolve, 3100)));
  expect(genreOf("New one")).toBe("R&B & Soul");
  expect(genres).toMatchObject({ progress: { done: 1, total: 2 } });
  expect(cache.genres).toEqual({ "new one": { genres: { soul: 2 } } });
});

test("does not count artists that are played too little to search for", async () => {
  await start(() => Response.json(SITE_GENRES));
  await act(() => scrobbles.applyUpload("mine.csv", at("Once", "2024-01-01T00:00:00Z", 1)));
  await settle();
  expect(lookups).toHaveLength(0);
  expect(genres).toMatchObject({ progress: null });
});

test("stops the lookup when the visitor goes back to the demo", async () => {
  await start(() => Response.json(SITE_GENRES));
  await act(() => scrobbles.applyUpload("mine.csv", played("New one")));
  await settle();
  await act(() => scrobbles.resetToDemo());
  await settle();
  expect(lookups[0].options.signal?.aborted).toBe(true);
  expect(genres).toMatchObject({ status: "ready", progress: null });
});
