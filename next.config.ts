import type { NextConfig } from "next";

/** Set when the site is served from a sub-path, e.g. `/last-fm-visualizer` on GitHub Pages. */
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // A static site: every stat is computed in the browser, so it can be hosted anywhere (GitHub Pages too).
  output: "export",
  basePath,
  env: {
    // `next/link` adds the base path itself; a plain `fetch` (the demo export) needs it from here.
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
