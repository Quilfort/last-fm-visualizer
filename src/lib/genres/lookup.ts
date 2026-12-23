import type { ArtistIds } from "../scrobbles/parse.ts";
import { topArtists } from "../scrobbles/stats/top.ts";
import type { Scrobble } from "../scrobbles/types.ts";
import type { GenreStore, StoredGenres } from "./genres.ts";
import { genresOfResult, pickArtist, type SearchArtist } from "./match.ts";

/*
 * Finds genres at ListenBrainz (by ID, many at a time) and MusicBrainz (by name,
 * one per second). Both are free, need no key and answer from the browser too, so
 * this runs in the script that fills data/genres/ and after an upload on the site.
 */

const LISTENBRAINZ = "https://api.listenbrainz.org/1/metadata";
const MUSICBRAINZ = "https://musicbrainz.org/ws/2";

const ARTISTS_PER_REQUEST = 100;
const SONGS_PER_REQUEST = 50;
/** MusicBrainz allows one request per second. */
const SEARCH_INTERVAL_MS = 1100;
const REQUEST_TIMEOUT_MS = 20_000;
/** MusicBrainz often answers "busy" to one request and helps the next. */
const ATTEMPTS = 6;
const RETRY_WAIT_MS = 1500;
/** After this many artists in a row without an answer, the service is down. */
const MAX_FAILURES_IN_A_ROW = 5;

/**
 * Searching by name takes a second or more per artist. Where somebody is waiting
 * (the site, and `npm run dev`), artists played less than this are left out.
 */
export const MIN_PLAYS_FOR_SEARCH = 5;

export interface LookupArtist {
  /** `keyOf(name)`. */
  key: string;
  name: string;
  plays: number;
  artistId?: string;
  songId?: string;
}

export interface LookupOptions {
  fetch: typeof fetch;
  /** Milliseconds; only compared with itself and with `deadline`. */
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  /** YYYY-MM-DD, stored with "nothing found". */
  today: string;
  /** Gets the results as they come in. */
  onFound: (results: GenreStore) => void;
  /** No request starts after this moment. */
  deadline?: number;
  signal?: AbortSignal;
  /** Artists with fewer plays are not searched by name, because that takes a second each. */
  minPlaysForSearch?: number;
  headers?: Record<string, string>;
}

/** Every artist in the export, most played first, with the IDs the export has for it. */
export function artistsToLookUp(scrobbles: Scrobble[], artistIds: ArtistIds): LookupArtist[] {
  return topArtists(scrobbles).map(({ key, label, count }) => ({
    key,
    name: label,
    plays: count,
    ...artistIds.get(key),
  }));
}

interface ListenBrainzTags {
  artist?: { tag: string; count: number; genre_mbid?: string }[];
}

type ArtistAnswer = { artist_mbid: string; tag?: ListenBrainzTags }[];
type SongAnswer = Record<string, { artist?: { artists?: { name: string }[] }; tag?: ListenBrainzTags }>;

/** ListenBrainz marks the tags that are genres. */
function genresOf(tags: ListenBrainzTags | undefined): Record<string, number> {
  const genres = (tags?.artist ?? []).filter((tag) => tag.genre_mbid && tag.count > 0);
  return Object.fromEntries(genres.map(({ tag, count }) => [tag, count]));
}

function chunks<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));
}

/** IDs for in a URL. The commas stay as they are: written as %2C, 100 IDs are too long for ListenBrainz (502). */
const idList = (ids: string[]) => ids.map(encodeURIComponent).join(",");

/** Text between quotes in a MusicBrainz search. */
const quoted = (text: string) => `"${text.replace(/[\\"]/g, "\\$&")}"`;

/** Thrown to end the lookup: the time is up, or it was aborted. */
class Stopped extends Error {}

/**
 * Looks up the artists and reports what it finds. Artists it got no answer for
 * are only counted in `failed`, so they are tried again next time.
 */
export async function lookUpGenres(artists: LookupArtist[], options: LookupOptions): Promise<{ failed: number }> {
  const { now, sleep, today, signal, deadline = Infinity, minPlaysForSearch = 0, headers } = options;
  const answered = new Set<string>();

  const checkTime = () => {
    if (signal?.aborted || now() >= deadline) throw new Stopped();
  };

  async function wait(ms: number) {
    if (now() + ms >= deadline) throw new Stopped();
    await sleep(ms);
  }

  /** Set when ListenBrainz says that no request is left for now. */
  let pauseUntil = 0;

  /** The answer as JSON, "refused" for a request the service does not accept, or null when it stays down. */
  async function request<T>(url: string): Promise<T | "refused" | null> {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      checkTime();
      try {
        const timeout = AbortSignal.timeout(Math.min(REQUEST_TIMEOUT_MS, Math.max(1, deadline - now())));
        const response = await options.fetch(url, {
          headers,
          signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        });
        if (response.ok) {
          const answer = (await response.json()) as T;
          const resetIn = Number(response.headers.get("x-ratelimit-reset-in"));
          if (response.headers.get("x-ratelimit-remaining") === "0" && resetIn > 0) pauseUntil = now() + resetIn * 1000;
          return answer;
        }
        if (response.status < 500 && response.status !== 429) return "refused";
      } catch {
        // No connection, a timeout or an answer that is not JSON: try again below.
      }
      checkTime();
      if (attempt < ATTEMPTS) await wait(RETRY_WAIT_MS * attempt);
    }
    return null;
  }

  async function requestListenBrainz<T>(path: string): Promise<T | "refused" | null> {
    if (pauseUntil > now()) await wait(pauseUntil - now());
    return request<T>(`${LISTENBRAINZ}${path}`);
  }

  function report(results: [LookupArtist, StoredGenres][]) {
    if (signal?.aborted) throw new Stopped();
    if (results.length === 0) return;
    for (const [artist] of results) answered.add(artist.key);
    options.onFound(Object.fromEntries(results.map(([artist, stored]) => [artist.key, stored])));
  }

  const nothingFor = ({ artistId }: LookupArtist): StoredGenres =>
    artistId ? { checked: today, byId: true } : { checked: today };
  const result = (artist: LookupArtist, genres: Record<string, number>): [LookupArtist, StoredGenres] => [
    artist,
    Object.keys(genres).length > 0 ? { genres } : nothingFor(artist),
  ];

  /** Leaves artists to the search by name; those with too few plays for that are done. */
  function leaveToSearch(rest: LookupArtist[]) {
    for (const artist of rest) toSearch.add(artist);
    report(rest.filter(({ plays }) => plays < minPlaysForSearch).map((artist) => [artist, nothingFor(artist)]));
  }

  /** Artists to search by name because they have no ID, or it led nowhere. */
  const toSearch = new Set(artists.filter((artist) => !artist.artistId && !artist.songId));

  async function byArtistId() {
    for (const group of chunks(artists.filter((artist) => artist.artistId), ARTISTS_PER_REQUEST)) {
      const ids = idList(group.map((artist) => artist.artistId!));
      const answer = await requestListenBrainz<ArtistAnswer>(`/artist/?inc=tag&artist_mbids=${ids}`);
      if (!answer) return; // after several attempts: the rest is for next time
      const entries = answer === "refused" ? [] : answer;
      const tags = new Map(entries.map((entry) => [entry.artist_mbid, entry.tag]));
      const known = group.filter((artist) => tags.has(artist.artistId!));
      report(known.map((artist) => result(artist, genresOf(tags.get(artist.artistId!)))));
      // MusicBrainz merged or removed the other IDs.
      leaveToSearch(group.filter((artist) => !known.includes(artist)));
    }
  }

  async function bySongId() {
    const withSong = artists.filter((artist) => !artist.artistId && artist.songId);
    for (const group of chunks(withSong, SONGS_PER_REQUEST)) {
      const ids = idList(group.map((artist) => artist.songId!));
      const answer = await requestListenBrainz<SongAnswer>(`/recording/?inc=artist+tag&recording_mbids=${ids}`);
      if (!answer) return;
      const found: [LookupArtist, StoredGenres][] = [];
      const rest: LookupArtist[] = [];
      for (const artist of group) {
        const song = answer === "refused" ? undefined : answer[artist.songId!];
        // With more than one artist on the song, the genres can be the other one's.
        const genres = song?.artist?.artists?.length === 1 ? genresOf(song.tag) : {};
        if (Object.keys(genres).length > 0) found.push(result(artist, genres));
        else rest.push(artist);
      }
      report(found);
      leaveToSearch(rest);
    }
  }

  async function byName() {
    const queue = artists.filter((artist) => toSearch.has(artist) && artist.plays >= minPlaysForSearch);
    let failures = 0;
    for (const [i, artist] of queue.entries()) {
      if (i > 0) await wait(SEARCH_INTERVAL_MS);
      const query = `artist:${quoted(artist.name)} OR alias:${quoted(artist.name)}`;
      const answer = await request<{ artists?: SearchArtist[] }>(
        `${MUSICBRAINZ}/artist?fmt=json&limit=10&query=${encodeURIComponent(query)}`,
      );
      if (!answer) {
        failures += 1;
        if (failures >= MAX_FAILURES_IN_A_ROW) return;
        continue;
      }
      failures = 0;
      const match = answer === "refused" ? null : pickArtist(artist.name, answer.artists ?? []);
      report([result(artist, match ? genresOfResult(match) : {})]);
    }
  }

  try {
    await byArtistId();
    await bySongId();
    await byName();
  } catch (error) {
    if (!(error instanceof Stopped)) throw error;
  }
  return { failed: artists.length - answered.size };
}
