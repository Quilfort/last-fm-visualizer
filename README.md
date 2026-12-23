# Last.fm Visualizer

A personal website for your Last.fm listening history: highlights, full rankings of
your artists, songs and albums, and when you listen to what, from a CSV export of your
scrobbles. It is a static site: the CSV is read and every stat is computed in your
browser, so it can be hosted anywhere (GitHub Pages too) and visitors can upload their own
export.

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
| **Special** (`/special`) | Four views, chosen with a dropdown. **Time of day**: plays per hour, and top artists and songs for morning (06–12), afternoon (12–18), evening (18–24) and night (00–06). **Consistency**: artists by the share of months, since your first play, in which you played them. **Forgotten favourites**: artists with 100 plays or more, but none in the last year. **Records**: busiest day, longest streak, song on repeat, milestones and comebacks |
| **Artist** (`/artist?name=<name>`) | One artist: all-time rank, plays and share of your plays, first and last play, plays and rank per year, top songs, albums, when you listen (per hour and weekday), records (busiest day, longest streak), and the full list of songs or every play |
| **Album** (`/album?artist=<artist>&album=<album>`) | The same for one album, with its share of the artist's plays and the songs on it |
| **Upload own data** (`/upload`) | How to get your export, and a file picker that loads it |

Click an artist, song or album name in a ranking to open its page (a song opens its artist).
Songs on the artist and album pages are not links.

Every page with stats has a **period filter**: all time, the last 12 months, or a single year. The
choice is kept in the URL (`?period=2024`) and stays when you switch pages with the menu, so you can
bookmark or share any view. On artist and album pages the timeline over the years and the
all-time rank always show your whole history, and so do Consistency and Forgotten
favourites on the Special page, where the filter is hidden; everything else follows the period.

All times are in **UTC**, the same as the export.

## 1. Get your data

1. Go to **<https://mainstream.ghan.nl/export.html>**. This is a free third-party tool
   (not part of this project) that exports your full Last.fm history.
2. Enter your Last.fm username, choose **Scrobbles** under *Select Type*, and export
   as **CSV**.
3. Then either:
   - **Upload it on the site:** click **Upload own data** in the header and pick the file.
     It is parsed in your browser and kept there (IndexedDB), so it survives a reload
     and is never sent to a server. **Back to demo** in the header forgets it again.
   - **Make it the demo data:** put it in `data/scrobbles/`. Before `npm run dev` and
     `npm run build`, `scripts/copy-demo.mjs` copies the most recently modified `.csv`
     there to `public/demo/scrobbles.csv`. Visitors who have not uploaded anything see
     this file. Restart the dev server after you add a new export.

Line 1 of the CSV must have exactly these columns, in this order (the export tool writes
it; quotes around the names are fine). An upload with any other line 1 is refused:

```
uts,utc_time,artist,artist_mbid,album,album_mbid,track,track_mbid
```

> **Privacy:** the demo file is served with the site, so anyone who opens it can download
> it. And `data/scrobbles/` is committed, so a public repository publishes it too. If you
> don't want that, leave `data/scrobbles/` empty (or ignore it in git) and delete
> `public/demo/scrobbles.csv` if an earlier run left it there: the site then shows only
> uploaded data. Uploaded files never leave the visitor's browser.

## 2. Run it

Requires Node.js 22.13+, 24 or 26+ (developed on Node 24).

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

**Hosting on a sub-path** (e.g. GitHub Pages at `https://<user>.github.io/last-fm-visualizer/`):
build with `BASE_PATH=/last-fm-visualizer npm run build` and publish `out/`. Links and the
demo download then include the base path.

**GitHub Pages** is set up in `.github/workflows/deploy.yml`: every push to `main` runs the
tests, builds with the right base path and publishes the site. Turn it on once under
*Settings → Pages → Build and deployment → Source: GitHub Actions*.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Static export to `out/`; serve that folder with any static web server |
| `npm run lint` | ESLint |
| `npm test` | Run the unit tests once |
| `npm run test:watch` | Run the unit tests in watch mode |

## Tests

The data logic is covered by unit tests with [Vitest](https://vitest.dev). They sit next
to the code as `*.test.ts` and cover:

- CSV parsing: quoted fields with commas, placeholder 1970 timestamps, empty rows, and the
  header check of uploads
- Rankings: ordering, ties, case-insensitive grouping, songs and albums per artist
- Period filtering: all time, a year, and the last 12 months, also for one artist or album
- Consistent and forgotten artists: thresholds, month boundaries, ties, merged spellings
- Records: songs on repeat, milestones and comebacks, for all time and within a period
- Time of day: hour boundaries, full coverage of all 24 hours, rankings per time slot, busiest hour
- Paging and links: page numbers, the pager window, URLs that keep the period, changing one filter without losing the rest, the active menu item

The tests use small hand-made fixtures, so they don't need your own CSV.

## How it's built

[Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and
[Recharts](https://recharts.org).

```
data/scrobbles/          your Last.fm CSV export, copied to public/demo/ as the demo data
scripts/copy-demo.mjs    does that copy before dev and build
src/
  app/                   one folder per page: page.tsx (Home), artists/, songs/, albums/, special/,
                         artist/ and album/ (detail pages), upload/. Each page.tsx renders a
                         client *View.tsx next to it. layout.tsx holds the provider and header
  components/
    data/                ScrobblesProvider (upload or demo), usePeriodView, DataStatus, DocumentTitle
    layout/              SiteHeader, NavLinks, DataSourceBadge, PageHeader, navigation.ts (the menu)
    ui/                  generic building blocks: Card, StatTile, RankedList, Pagination, Icon, MusicLoader
    charts/              Recharts wrappers (client components)
    filters/             PeriodSelect (?period=) and ShowSelect (?show=), client components
    special/             the views of the Special page, e.g. ConsistencySection
    dashboard/           page sections composed from ui/ and charts/, e.g. RankingOverview
    detail/              sections of the artist and album pages, e.g. YearsCard, FullListCard
  lib/
    format.ts            number, date and hour formatting
    pagination.ts        paging a list and the pager's page numbers
    url.ts               links that keep the period, page, list and view in the URL, and artist/album links
    scrobbles/
      store.ts           keeps an upload in the browser (IndexedDB)
      readExport.ts      checks line 1 of an uploaded file, then parses it
      pageData.ts        what every page needs: the period and the scrobbles in it
      detailData.ts      the plays of one artist or album, found by name
      parse.ts           CSV → Scrobble objects, and the header check
      period.ts          period filter
      timeOfDay.ts       time slots and rankings per slot
      stats/             rankBy (one engine for every top artists, songs or albums list), summary, plays per hour,
                         detail.ts: per year, rank per year, first/last play, streaks, weekdays,
                         loyalty.ts: consistent and forgotten artists,
                         records.ts: song on repeat, milestones, comebacks
```

**Design principles**

- All calculations are pure functions in `src/lib`: data in, result out. Components only render.
- Every page with stats follows the same pattern: `usePeriodView()` (the loaded scrobbles, the period
  and the plays in it), then a `PageHeader`, then sections. Adding a page means a folder in `src/app` and one line in
  `components/layout/navigation.ts`.
- Every "top X" list uses one function, `rankBy(scrobbles, toSubject, limit)`. A new
  question is usually *filter first, then rank*. For example, top artists in the morning is
  `topArtists(filterByHours(scrobbles, 6, 12))`.
- The demo CSV is parsed once per page load (a 30 MB export takes about two seconds) and kept
  in memory. An upload is parsed once, when you pick it, and stored already parsed. Moving between pages only filters and counts.
- Data issues are handled in one place: plays with a placeholder 1970 timestamp count toward
  "all time" but are skipped in year filters and hour-based stats. Artists, tracks and
  albums are grouped by name, case-insensitively (MusicBrainz IDs are often missing).
