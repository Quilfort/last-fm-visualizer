# Last.fm Visualizer

A personal website for your Last.fm listening history: highlights, full rankings of
your artists, songs and albums, and when you listen to what. Everything runs locally
on a CSV export of your scrobbles.

> 🤖 This project was built with [Claude Code](https://claude.com/claude-code), from
> the plan and the code to the unit tests.

## Features

The site has a menu along the top with these sections:

| Page | What you see |
| --- | --- |
| **Home** (`/`) | Highlights: totals, your #1 artist, song and album, your busiest hour, the top 5 of each, and your favourite artist for every part of the day |
| **Artists** (`/artists`) | Every artist you listened to, ranked by plays, 50 per page |
| **Songs** (`/songs`) | Every song, ranked by plays |
| **Albums** (`/albums`) | Every album, ranked by plays |
| **Special** (`/special`) | Time of day: plays per hour, and top artists and songs for morning (06–12), afternoon (12–18), evening (18–24) and night (00–06) |
| **Artist** (`/artists/<name>`) | One artist: all-time rank, plays and share of your plays, first and last play, plays and rank per year, top songs, albums, when you listen (per hour and weekday), records (busiest day, longest streak), and the full list of songs or every play |
| **Album** (`/albums/<artist>/<album>`) | The same for one album, with its share of the artist's plays and the songs on it |

Click any artist, song or album name in a list to open its page (a song opens its artist).

Every page has a **period filter**: all time, the last 12 months, or a single year. The
choice is kept in the URL (`?period=2024`) and stays when you switch pages, so you can
bookmark or share any view. On artist and album pages the timeline over the years and the
all-time rank always show your whole history; everything else follows the period.

All times are in **UTC**, the same as the export.

## 1. Get your data

1. Go to **<https://mainstream.ghan.nl/export.html>**. This is a free third-party tool
   (not part of this project) that exports your full Last.fm history.
2. Enter your Last.fm username and export your scrobbles as **CSV**.
3. Put the CSV file in this folder:

   ```
   data/scrobbles/
   ```

   The file name doesn't matter. If there are several `.csv` files, the app uses the most
   recently modified one, so to update your data you drop in a new export and restart
   the server (`npm run dev` or `npm start`). The CSV is read on the first page load
   and kept in memory until the server stops.

The CSV needs these columns (the export tool produces them):

```
uts,utc_time,artist,artist_mbid,album,album_mbid,track,track_mbid
```

> **Privacy:** `data/` is deliberately *not* inside `public/`, so your history is never
> served as a downloadable file. The server reads the CSV and only sends the computed
> stats to the browser. If you fork this repository publicly, consider adding
> `data/scrobbles/*.csv` to `.gitignore` so you don't publish your listening history.

## 2. Run it

Requires Node.js 22.12 or later (developed on Node 24).

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm test` | Run the unit tests once |
| `npm run test:watch` | Run the unit tests in watch mode |

## Tests

The data logic is covered by unit tests with [Vitest](https://vitest.dev). They sit next
to the code as `*.test.ts` and cover:

- CSV parsing: quoted fields with commas, placeholder 1970 timestamps, empty rows
- Rankings: ordering, ties, case-insensitive grouping, songs and albums per artist
- Period filtering: all time, a year, and the last 12 months
- Time of day: hour boundaries, full coverage of all 24 hours, rankings per time slot, busiest hour
- Paging and links: page numbers, the pager window, URLs that keep the period, the active menu item

The tests use small hand-made fixtures, so they don't need your own CSV.

## How it's built

[Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and
[Recharts](https://recharts.org).

```
data/scrobbles/          your Last.fm CSV export (not publicly served)
src/
  app/                   one folder per page: page.tsx (Home), artists/, songs/, albums/, special/
                         artists/[artist]/ and albums/[artist]/[album]/ are the detail pages
                         layout.tsx holds the site header; loading.tsx is the skeleton
  components/
    layout/              SiteHeader, NavLinks, PageHeader, and navigation.ts (the menu items)
    ui/                  generic building blocks: Card, StatTile, RankedList, Pagination, Icon
    charts/              Recharts wrappers (client components)
    filters/             PeriodSelect (client component, writes ?period=)
    dashboard/           page sections composed from ui/ and charts/, e.g. RankingOverview
    detail/              sections of the artist and album pages, e.g. YearsCard, FullListCard
  lib/
    format.ts            number, date and hour formatting
    pagination.ts        paging a list and the pager's page numbers
    url.ts               links that keep the period, page and list in the URL, and artist/album links
    scrobbles/
      load.ts            reads and caches the newest CSV (server-only)
      pageData.ts        what every page needs: the period and the scrobbles in it
      detailData.ts      the plays of one artist or album, found by its URL name (server-only)
      parse.ts           CSV → Scrobble objects
      period.ts          period filter
      timeOfDay.ts       time slots and rankings per slot
      stats/             rankBy (one engine for every ranking), summary, plays per hour,
                         detail.ts: per year, rank per year, first/last play, streaks, weekdays
```

**Design principles**

- All calculations are pure functions in `src/lib`: data in, result out. Components only render.
- Every page follows the same pattern: `getPeriodData(searchParams)`, then a `PageHeader`,
  then sections. Adding a page means a folder in `src/app` and one line in
  `components/layout/navigation.ts`.
- Every "top X" list uses one function, `rankBy(scrobbles, toSubject, limit)`. A new
  question is usually *filter first, then rank*. For example, top artists in the morning is
  `topArtists(filterByHours(scrobbles, 6, 12))`.
- The CSV is parsed once per server process and kept in memory. Each request only filters
  and counts.
- Data issues are handled in one place: plays with a placeholder 1970 timestamp count toward
  "all time" but are skipped in year filters and hour-based stats. Artists, tracks and
  albums are grouped by name, case-insensitively (MusicBrainz IDs are often missing).
