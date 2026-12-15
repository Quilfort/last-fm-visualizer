import "server-only";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { parseScrobblesCsv } from "./parse";
import type { Scrobble } from "./types";

const DATA_DIR = path.join(process.cwd(), "data", "scrobbles");

/** Returns the path of the most recently modified CSV in the data folder. */
async function findLatestExport(): Promise<string> {
  const csvFiles = (await readdir(DATA_DIR)).filter((name) => name.endsWith(".csv"));
  if (csvFiles.length === 0) {
    throw new Error(`No scrobble export (.csv) found in ${DATA_DIR}`);
  }

  const withMtime = await Promise.all(
    csvFiles.map(async (name) => {
      const fullPath = path.join(DATA_DIR, name);
      return { fullPath, mtime: (await stat(fullPath)).mtimeMs };
    }),
  );
  return withMtime.sort((a, b) => b.mtime - a.mtime)[0].fullPath;
}

async function readScrobbles(): Promise<Scrobble[]> {
  const csv = await readFile(await findLatestExport(), "utf8");
  return parseScrobblesCsv(csv);
}

let cached: Promise<Scrobble[]> | null = null;

/**
 * All scrobbles, newest first. The CSV is read and parsed once per server
 * process; later calls reuse the result.
 */
export function loadScrobbles(): Promise<Scrobble[]> {
  cached ??= readScrobbles().catch((error) => {
    cached = null; // allow a retry after e.g. a missing file is added
    throw error;
  });
  return cached;
}
