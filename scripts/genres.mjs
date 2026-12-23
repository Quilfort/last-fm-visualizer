// Finds a genre for every artist in the newest export in data/scrobbles/, keeps
// it in data/genres/artists.json, and writes that file plus your corrections to
// public/demo/genres.json for the site.
//
//   npm run genres                             looks up everything that is missing
//   node scripts/genres.mjs --max-seconds 60   what dev and build run: new artists
//                                              only, and it never makes them fail
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { newestExport } from "./newest-export.mjs";

const GENRES_DIR = path.join(process.cwd(), "data", "genres");
const ARTISTS_FILE = path.join(GENRES_DIR, "artists.json");
const CORRECTIONS_FILE = path.join(GENRES_DIR, "corrections.json");
const TARGET = path.join(process.cwd(), "public", "demo", "genres.json");

const SAVE_INTERVAL_MS = 5000;
/** Unknown artists with this many plays are listed, as a hint for corrections.json. */
const HINT_PLAYS = 100;

const flag = process.argv.indexOf("--max-seconds");
const maxSeconds = flag === -1 ? null : Number(process.argv[flag + 1]);

/** A JSON file, or {} when it does not exist. A broken file is an error, so it is never overwritten. */
async function readJson(file) {
  const text = await readFile(file, "utf8").catch((error) => {
    if (error.code === "ENOENT") return "{}";
    throw error;
  });
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`${path.relative(process.cwd(), file)} is not valid JSON: ${error.message}`);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Writes through a temporary file, so stopping halfway can't leave half a file.
 * On Windows an editor or virus scanner can hold the file for a moment.
 */
async function writeText(file, text) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(`${file}.tmp`, text);
  for (let attempt = 1; ; attempt++) {
    try {
      return await rename(`${file}.tmp`, file);
    } catch (error) {
      if (attempt === 5) throw error;
      await sleep(200 * attempt);
    }
  }
}

/** One artist per line, in a fixed order, so a git diff shows what was added. */
function storeToText(store) {
  const lines = Object.entries(store)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, stored]) => `${JSON.stringify(key)}: ${JSON.stringify(stored)}`);
  return `{\n${lines.join(",\n")}\n}\n`;
}

async function main() {
  // Node 22.18+ and 24 read TypeScript themselves; an older one fails here.
  const [{ parseExport }, { artistsToLookUp, lookUpGenres, MIN_PLAYS_FOR_SEARCH }, { buildGenreIndex, correctionErrors, needsLookup }] =
    await Promise.all([
      import("../src/lib/scrobbles/parse.ts"),
      import("../src/lib/genres/lookup.ts"),
      import("../src/lib/genres/genres.ts"),
    ]);

  /** Before dev and build a broken file costs only what is in it; `npm run genres` stops and says why. */
  const readOrSkip = (file) =>
    readJson(file).catch((error) => {
      if (maxSeconds === null) throw error;
      console.warn(`Genres: ${error.message}`);
      return null;
    });
  const corrections = (await readOrSkip(CORRECTIONS_FILE)) ?? {};
  const known = await readOrSkip(ARTISTS_FILE);
  let store = known ?? {};
  const mistakes = correctionErrors(corrections);
  if (mistakes.length > 0) {
    const text = `data/genres/corrections.json:\n  ${mistakes.join("\n  ")}`;
    if (maxSeconds === null) throw new Error(text);
    console.warn(text);
  }
  const publish = () => writeText(TARGET, JSON.stringify({ artists: store, corrections }));

  const newest = await newestExport();
  // Looking up now would overwrite the broken file.
  if (!newest || !known) return publish();

  const { scrobbles, artistIds } = parseExport(await readFile(newest.fullPath, "utf8"));
  const artists = artistsToLookUp(scrobbles, artistIds);
  const today = new Date().toISOString().slice(0, 10);
  const stored = (key) => (Object.hasOwn(store, key) ? store[key] : undefined);
  const missing = artists.filter(
    ({ key, artistId, plays }) =>
      needsLookup(stored(key), today, maxSeconds === null, Boolean(artistId)) &&
      // A search by name takes seconds, so dev and build leave the least played artists to `npm run genres`.
      (maxSeconds === null || artistId || plays >= MIN_PLAYS_FOR_SEARCH),
  );

  if (missing.length > 0) {
    console.log(`Genres: looking up ${missing.length} of ${artists.length} artists…`);
    let done = 0;
    let saved = Date.now();
    let saving = Promise.resolve();
    const { failed } = await lookUpGenres(missing, {
      fetch,
      now: Date.now,
      sleep,
      today,
      deadline: maxSeconds === null ? undefined : Date.now() + maxSeconds * 1000,
      headers: { "User-Agent": "scrobble-genres/1.0" },
      onFound: (results) => {
        store = { ...store, ...results };
        done += Object.keys(results).length;
        if (Date.now() - saved < SAVE_INTERVAL_MS) return;
        saved = Date.now();
        console.log(`Genres: ${done} of ${missing.length}`);
        // A save that fails here is not the last one; the save at the end reports it.
        saving = saving.then(() => writeText(ARTISTS_FILE, storeToText(store))).catch(() => undefined);
      },
    });
    await saving;
    if (done > 0) await writeText(ARTISTS_FILE, storeToText(store));
    if (failed > 0) {
      console.warn(`Genres: ${failed} artists left for next time. \`npm run genres\` looks them up without a time limit.`);
    }
  }
  await publish();

  const { genreOf } = buildGenreIndex([store], corrections);
  const unknown = artists.filter(({ name }) => genreOf(name) === "Unknown");
  console.log(`Genres: ${artists.length - unknown.length} of ${artists.length} artists have a genre.`);
  if (maxSeconds === null) {
    const hints = unknown.filter(({ plays }) => plays >= HINT_PLAYS);
    if (hints.length > 0) {
      console.log(`Without a genre, ${HINT_PLAYS} plays or more. Add them to data/genres/corrections.json:`);
      for (const { name, plays } of hints) console.log(`  ${name} (${plays} plays)`);
    }
  }
}

try {
  await main();
} catch (error) {
  console.error(`Genres: ${error.message}`);
  // Before dev and build the site matters more than its genres.
  if (maxSeconds === null) process.exitCode = 1;
}
