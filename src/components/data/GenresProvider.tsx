"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { buildGenreIndex, needsLookup, type Corrections, type GenreIndex, type GenreStore } from "@/lib/genres/genres";
import { artistsToLookUp, lookUpGenres, MIN_PLAYS_FOR_SEARCH, type LookupArtist } from "@/lib/genres/lookup";
import type { ArtistIds } from "@/lib/scrobbles/parse";
import { keyOf } from "@/lib/scrobbles/stats/rank";
import { loadGenreCache, saveGenreCache } from "@/lib/scrobbles/store";
import type { Scrobble } from "@/lib/scrobbles/types";
import { useScrobbles } from "./ScrobblesProvider";

/** Written by scripts/genres.mjs from data/genres/. */
const GENRES_URL = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/demo/genres.json`;

/** How often found genres reach the pages and the browser's storage. */
const FLUSH_INTERVAL_MS = 3000;

interface SiteGenres {
  artists: GenreStore;
  corrections: Corrections;
}

export interface LookupProgress {
  done: number;
  total: number;
}

export type GenresState =
  | { status: "loading" }
  | { status: "error" }
  | {
      status: "ready";
      index: GenreIndex;
      /** Set while the browser looks up artists from an upload. */
      progress: LookupProgress | null;
    };

const GenresContext = createContext<GenresState | null>(null);

/** The artists of an upload that neither the site nor this browser knows. */
function missingArtists(
  scrobbles: Scrobble[],
  artistIds: ArtistIds,
  site: SiteGenres,
  cache: GenreStore,
  today: string,
): LookupArtist[] {
  const corrected = new Set(Object.keys(site.corrections).map((name) => keyOf(name)));
  const known = [site.artists, cache].map((store) => new Map(Object.entries(store)));
  return artistsToLookUp(scrobbles, artistIds).filter(
    ({ key, plays, artistId, songId }) =>
      !corrected.has(key) &&
      (artistId || songId || plays >= MIN_PLAYS_FOR_SEARCH) &&
      known.every((store) => needsLookup(store.get(key), today, true, Boolean(artistId))),
  );
}

/**
 * Knows the genre of every artist: from the site's own file, and for an upload
 * also from what this browser looks up in the background.
 */
export function GenresProvider({ children }: { children: ReactNode }) {
  const { state } = useScrobbles();
  const [site, setSite] = useState<SiteGenres | "error" | null>(null);
  const [cache, setCache] = useState<GenreStore>({});
  const [progress, setProgress] = useState<LookupProgress | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(GENRES_URL)
      .then(async (response): Promise<SiteGenres | "error"> => (response.ok ? response.json() : "error"))
      .catch(() => "error" as const)
      .then((genres) => {
        if (!cancelled) setSite(genres);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (state.status !== "ready" || state.source !== "upload" || !site || site === "error") return;
    const { scrobbles, artistIds } = state;
    const controller = new AbortController();
    const { signal } = controller;
    let flushTimer: ReturnType<typeof setTimeout> | undefined;

    async function findMissing(site: SiteGenres) {
      // Without IndexedDB the genres last until the page closes.
      let found = await loadGenreCache().catch((): GenreStore => ({}));
      if (signal.aborted) return;
      setCache(found);

      const today = new Date().toISOString().slice(0, 10);
      const missing = missingArtists(scrobbles, artistIds, site, found, today);
      if (missing.length === 0) return;

      let done = 0;
      const flush = () => {
        clearTimeout(flushTimer);
        flushTimer = undefined;
        setCache(found);
        setProgress({ done, total: missing.length });
        void saveGenreCache(found).catch(() => undefined);
      };
      setProgress({ done, total: missing.length });
      await lookUpGenres(missing, {
        fetch: (input, init) => fetch(input, init),
        now: () => performance.now(),
        sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
        today,
        signal,
        minPlaysForSearch: MIN_PLAYS_FOR_SEARCH,
        onFound: (results) => {
          found = { ...found, ...results };
          done += Object.keys(results).length;
          flushTimer ??= setTimeout(flush, FLUSH_INTERVAL_MS);
        },
      });
      if (signal.aborted) return;
      flush();
      setProgress(null);
    }

    void findMissing(site);
    return () => {
      controller.abort();
      clearTimeout(flushTimer);
      setProgress(null);
    };
  }, [state, site]);

  const index = useMemo(
    () => (site && site !== "error" ? buildGenreIndex([site.artists, cache], site.corrections) : null),
    [site, cache],
  );

  const value = useMemo<GenresState>(() => {
    if (index) return { status: "ready", index, progress };
    return { status: site === "error" ? "error" : "loading" };
  }, [index, progress, site]);

  return <GenresContext value={value}>{children}</GenresContext>;
}

export function useGenres(): GenresState {
  const value = useContext(GenresContext);
  if (!value) throw new Error("useGenres must be used inside <GenresProvider>");
  return value;
}
