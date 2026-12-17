# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev`: dev server on http://localhost:3000. A `dev` entry is in `.claude/launch.json`. If a server is already running, `next dev` refuses to start a second one.
- `npm run build`: production build (Turbopack). It also type-checks.
- `npm run lint`: ESLint (flat config). Don't use `next lint`; v16 removed it.
- `npm test`: Vitest, run once. `npm run test:watch` runs it in watch mode.
- One test file: `npx vitest run src/lib/scrobbles/period.test.ts`. One test by name: add `-t "last 12 months"`.

Tests are `src/**/*.test.ts`, run in a Node environment, and use hand-made fixtures from `src/lib/scrobbles/testing.ts` (`scrobble(artist, track, playedAt?, album?)`), never the real CSV.

## What it is

A local-only Next.js 16 App Router site that shows stats from a Last.fm scrobble CSV export. There is no database or API. The server reads the newest `.csv` in `data/scrobbles/` by modification time. `data/` is outside `public/` on purpose, so the raw history is never served; only computed stats reach the browser. The CSV columns are `uts,utc_time,artist,artist_mbid,album,album_mbid,track,track_mbid`. All times are UTC.

## Architecture

**Data flow (server only):** `lib/scrobbles/load.ts` reads and parses the CSV once per server process and caches the promise in a module variable, so a new export only shows up after the dev server restarts. `lib/scrobbles/pageData.ts` → `getPeriodData(searchParams)` is the one entry point every page uses. It returns the period, its label and options, and the scrobbles filtered to that period. Both files `import "server-only"`.

**Page pattern:** each `src/app/<section>/page.tsx` awaits `searchParams`, calls `getPeriodData`, renders `PageHeader` (title plus period dropdown) and then sections from `components/dashboard/`. To add a page, create the route folder and add one entry to `NAV_ITEMS` in `components/layout/navigation.ts`.

**Detail pages:** `app/artists/[artist]` and `app/albums/[artist]/[album]`. The artist is part of the album URL because albums are grouped per artist (`keyOf(artist, album)`), so same-named albums by different artists stay apart. `lib/scrobbles/detailData.ts` (`getArtistData` / `getAlbumData`) decodes the segments (`fromSegment`), matches names case-insensitively and returns `null` for a name that was never played (→ `notFound()`). The shown name is the newest spelling (`subjectAll[0]`). `detailStats(...)` in `lib/scrobbles/stats/detail.ts` builds every section. On purpose, the timeline (first and last play, plays per year, rank per year) and the all-time rank ignore the period; the rest follows it. Section components live in `components/detail/`; `FullListCard` switches between "All songs" and "Play history" with `?list=`.

**Calculations are pure functions in `src/lib`.** Components only render. Every "top X" list goes through one engine, `rankBy(scrobbles, toSubject, limit?)` in `lib/scrobbles/stats/rank.ts`. `toSubject` returns `{ key, label, sublabel? }`, or `null` to skip a scrobble. Keys come from `keyOf(...)`, which groups by name case-insensitively because MusicBrainz IDs are often missing. Scrobbles are ordered newest first, so the latest spelling becomes the label. New questions are usually *filter, then rank*, e.g. `topArtists(filterByHours(scrobbles, 6, 12))`. Time-of-day slots are defined in `lib/scrobbles/timeOfDay.ts`.

**Undated plays:** Last.fm writes placeholder timestamps (uts 1, 2, 3…). `parse.ts` turns anything before 2002 into `playedAt: null`. These plays count toward "all time" but are left out of year / last-12-months filters and of every hour-based stat. Keep this rule in mind whenever you touch `playedAt`.

**URL state:** the view state lives only in search params: `?period=` (`all` is the default, or `last12`, or a 4-digit year) and `?page=` (1-based, 50 per page in `RankingOverview`). Detail pages add `?list=` (`songs` is the default, or `history`). Build every internal link with `buildHref(path, { period, page, list })` from `lib/url.ts`, which leaves default values out of the URL; for detail pages use `artistHref(name, view)` / `albumHref(artist, album, view)`, which encode each name as one path segment (dots too). Make a list's names clickable with the `hrefFor` prop of `RankedList` (also on `TopListCard`, `RankingOverview` and `TimeOfDayRankings`): artists and songs link to the artist page, albums to the album page (the artist is the album's `sublabel`). "Last 12 months" counts back from the newest play in the export, not from today.

**Client components** are kept small: `PeriodSelect` (calls `router.push` with a new period and goes back to page 1), `NavLinks` (`useSearchParams`, wrapped in `Suspense` in `SiteHeader`, so the period carries across pages), and the Recharts wrappers in `components/charts/`. `CountBarChart` is the generic bar chart; server components can only pass it plain data (`{ label, count, tooltip? }`), not formatter functions.

**Styling:** the look is "Riso chart": two riso inks on cool paper, pink (`highlight`) for rank numbers, the #1 and the current tab or page, medium blue (`accent`) for bars and links. Tailwind 4 through the `@tailwindcss/turbopack` loader in `next.config.ts`; there is no PostCSS config. Theme colors (`background`, `foreground`, `surface`, `border`, `muted`, `track`, `accent`, `highlight`, `on-accent`) are CSS variables in `src/app/globals.css`, with a dark variant through `prefers-color-scheme`. Use those tokens (`bg-surface`, `text-muted`…) rather than raw colors. Charts use `var(--…)` directly; `CountBarChart` prints its highest bar in pink. The one typeface is Archivo, and its width axis carries the hierarchy: `font-stretch-[62%]` for figures and ranks, `font-stretch-[112%]`–`[125%]` for headings and names. Sections sit on the paper without boxes or rounded corners (`Card`); small facts sit on a `bg-surface` tint (`StatTile`). Each page has at most one `ChartTopper` (the big pink rank printed over a blue band, mixed through `.overprint`), and its band slide-in is the only motion. Write descriptions as sentences with `periodPhrase` ("in 2024"), not "A · B" strings.
