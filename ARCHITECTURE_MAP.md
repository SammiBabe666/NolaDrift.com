# Architecture map

One creative world with two entrances, published as three static sites. None of them has a server, accounts or a database. Everything is built ahead of time and served by GitHub Pages.

```
                         noladrift.com  (the threshold)
                    ┌──────────────┴──────────────┐
             I · the artist                II · the machines
         Enter the Drift → /drift/      Enter the FX Mic Hub → fx.noladrift.com
                    │                              │
   ┌────────────────┼─────────────────┐            ├── 13 collections (27 packs)
   /artist/    /the-low-way/   /sound/            ├── tools: ND FX Maker · Forge 2.5 ·
   /altar/     /discography/   /demos/            │   Signal Chain Designer · Sample Forge ·
   /workshop/  /tarot/         /archive/          │   Share Studio · Vocal Character Library
   /contact/   /press-kit/                        ├── Installation Assistant · Recovery Center
   /discography/<release>/                        ├── Performance Academy
                    │                              └── works.html (other works)
                    └── the moth ── Daily Drift ── daily.noladrift.com
                                   (/, /day/<date>/, /omen/<slug>/, /experiment/<slug>/,
                                    /archive/, /kept/, /about/)
```

The two entrances link to each other in both directions. The Altar and the Workshop lead into the machines, and every hub page leads back to noladrift.com.

## noladrift.com (this repository)

**Stack:** plain HTML, CSS and a little JavaScript, built by `build.mjs` (Node 18+, no dependencies). It is published by `.github/workflows/deploy.yml` on every push to `main` and nightly after midnight Eastern time.

```
src/
  data/            content, as JavaScript modules (the one place to edit words)
    site.mjs         tagline, links, menu (nav), contact, Daily Drift address
    artist.mjs       biography
    drift.mjs        the eight sections of the Drift page
    releases.mjs     releases (loaded from music/releases.json)
    music/           releases.json + demos.json: the music manifests the admin writes
    altar.json       the Altar's gear (written by the private admin)
    instruments.mjs  the Altar's introduction and its tools of the trade
    projects.mjs     FX Mic Hub card, OP-1 creations, Other Works
    archive.mjs      featured video, archive shelves
    oath.mjs         the Low Way oath
    stats.mjs        every number on the site, computed (never typed)
    hub-collections.json  snapshot of the hub's collection list (refreshed by CI)
  content/         long-form text as HTML (The Low Way and its expansion)
  lib.mjs          shared components: layout, header/menu, footer, page hero,
                   cards, audio player, video, structured data, url()/esc()
  pages.mjs        one function per page, all composed from lib.mjs + data
  daily.mjs        forwarding pages for the old Daily Drift addresses
  updates.mjs      What's new in the drift: the strip on the threshold and /updates/ (content: data/updates.mjs)
  journal.mjs      The Journal: /journal/ and /journal/<slug>/ (content: data/journal.json, written by the admin's
                   Journal Manager; templates: journal-render.mjs; allowed writing: journal-html.mjs)
public/            copied as is: css/site.css, js/site.js (menu, player),
                   js/tarot.js, data/tarot.json, images/, audio/, video/,
                   fonts/, downloads/ (the Low Way PDF + EPUB), CNAME
scripts/
  check.mjs          built-site checker (links, assets, metadata, counts, sitemap)
  browser-check.mjs  every page in Chromium at 320/390/1440 px
  sync-hub-stats.mjs refreshes hub-collections.json from fx.noladrift.com
  import-tarot.mjs   pulls card text from the Tarot Oracle project
  make-book.mjs      builds the Low Way PDF and EPUB
```

**Shared components** (in `src/lib.mjs`) used by every page: the layout (`<head>` metadata, sharing tags, structured data), the header with the main menu from `nav`, the footer with the room links and listening links, the page hero, the content cards, the site audio player, the demo video, and the external-link helper. A page is just data passed through these.

**Content schemas:**
- *A release* has a slug, title, type, date, cover, tracks (each with a title and an audio file), listening links, an optional `bandcampId`, an introduction and track stories.
- *A project* has a title, description, status notes, image, internal anchor, and download, repo and demo links.
- *An instrument* has a name, maker, image and words.

Each type has its own shape, and nothing is forced into one schema.

**Numbers:** `src/data/stats.mjs` counts releases and tracks from `releases.mjs`, tarot cards from `tarot.json`, and hub collections, packs, effects and samples from the hub snapshot, using the same rules as the hub's own `hub/stats.js`. `check.mjs` fails if any page's number disagrees.

## The Daily Drift (`the-daily-drift-tool`)

**Stack:** the same approach. `src/build.mjs` builds from markdown, with no dependencies. It is published on every push, and an hourly run publishes the new day's pages as soon as it can after midnight Eastern (it does nothing once they are live). Share cards are drawn in the browser by `site/js/card.mjs`.

```
content/omens/*.md        999 omens (omen, reflection, invitation, theme, tags)
content/experiments/*.md  999 experiments (experiment, materials, challenge,
                          discovery, category, difficulty, needs, tags)
src/content.mjs           collection settings (start date 2026-12-05 for both)
site/js/core.mjs          date and rotation logic, shared by the build and the browser
site/js/render.mjs        page templates, shared by the build and the browser
site/js/app.mjs           browser extras: keep, notes, search, calendar, catch-up
site/js/taxonomy.mjs      allowed themes, categories, difficulties, needs
scripts/validate.mjs      content rules (exactly 999 each, unique, safe, complete)
scripts/test-dates.mjs    rotation, time zones, leap years, sealing, rendering
scripts/check-site.mjs    built-site checker (links, metadata, canonical, sitemap)
scripts/browser-test.mjs  Playwright checks (manual)
```

**Selection:** day *n* after the start date, counted in Eastern time, shows entry *n mod 999*. Every visitor sees the same pair. All 999 entries appear before any repeats. Nothing depends on the visitor's clock or stored state. Each collection turns independently.

## FX Mic Hub (`unofficial-TE-FX-mic-hub`)

**Stack:** hand-written HTML pages, each carrying its own CSS, plus shared scripts. There is no build step: GitHub Pages publishes `main` directly to `fx.noladrift.com`.

```
assistant/collections.js   THE list of collections and packs (used by the
                           Installation Assistant, Download All, ND FX Maker, counts)
hub/stats.js               counts that list; fills data-stat / data-stat-word
hub/download-all.js, hub/fxmaker-core.js
<collection>.html + <collection>/   one page and one folder of packs per collection
build.html (ND FX Maker), forge.html, chain.html, sample-forge.html, share.html,
characters.html, academy.html, recovery.html, works.html
tests/*.test.js            unit tests (run by .github/workflows/tests.yml)
tests/*-e2e.js             browser tests (manual, need Chrome)
```

**The link between the hub and this site:** noladrift.com's deploy reads `https://fx.noladrift.com/assistant/collections.js` on every build, so the numbers on the Workshop, Archive and Drift pages follow the hub automatically. If the hub can't be reached, the last committed snapshot is used.
