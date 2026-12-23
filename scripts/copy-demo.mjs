// Copies the newest export in data/scrobbles/ (by modification time) to
// public/demo/scrobbles.csv, where the site loads it as the demo data.
// Runs before `npm run dev` and `npm run build`.
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { DATA_DIR, newestExport } from "./newest-export.mjs";

const TARGET = path.join(process.cwd(), "public", "demo", "scrobbles.csv");

const newest = await newestExport();
if (!newest) {
  console.warn(`No .csv in ${DATA_DIR}: the site will have no demo data, only uploads.`);
  process.exit(0);
}

await mkdir(path.dirname(TARGET), { recursive: true });
await copyFile(newest.fullPath, TARGET);
console.log(`Demo data: ${newest.name} → public/demo/scrobbles.csv`);
