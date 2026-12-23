import { readdir, stat } from "node:fs/promises";
import path from "node:path";

export const DATA_DIR = path.join(process.cwd(), "data", "scrobbles");

/** The most recently modified .csv in data/scrobbles/, or null when there is none. */
export async function newestExport() {
  const names = (await readdir(DATA_DIR).catch(() => [])).filter((name) => name.endsWith(".csv"));
  const files = await Promise.all(
    names.map(async (name) => {
      const fullPath = path.join(DATA_DIR, name);
      return { name, fullPath, mtime: (await stat(fullPath)).mtimeMs };
    }),
  );
  return files.sort((a, b) => b.mtime - a.mtime)[0] ?? null;
}
