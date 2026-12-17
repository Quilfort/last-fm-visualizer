// Copies the newest export in data/scrobbles/ (by modification time) to
// public/demo/scrobbles.csv, where the site loads it as the demo data.
// Runs before `npm run dev` and `npm run build`.
import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data", "scrobbles");
const TARGET = path.join(process.cwd(), "public", "demo", "scrobbles.csv");

const names = (await readdir(DATA_DIR).catch(() => [])).filter((name) => name.endsWith(".csv"));
if (names.length === 0) {
  console.warn(`No .csv in ${DATA_DIR}: the site will have no demo data, only uploads.`);
  process.exit(0);
}

const files = await Promise.all(
  names.map(async (name) => {
    const fullPath = path.join(DATA_DIR, name);
    return { name, fullPath, mtime: (await stat(fullPath)).mtimeMs };
  }),
);
const newest = files.sort((a, b) => b.mtime - a.mtime)[0];

await mkdir(path.dirname(TARGET), { recursive: true });
await copyFile(newest.fullPath, TARGET);
console.log(`Demo data: ${newest.name} → public/demo/scrobbles.csv`);
