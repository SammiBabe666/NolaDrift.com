# NolaDrift.com

The official home of **Nola Drift — haunted comfort music.**

A fast, static website with no frameworks and no dependencies: plain HTML, CSS and a little JavaScript, built by one small Node script and hosted free on GitHub Pages.

```
/                       the threshold (Enter the Drift · Enter the FX Mic Hub)
/drift/                 home
/artist/                the artist
/the-low-way/           the philosophy (same address it had on the hub)
/sound/                 the sound
/altar/                 instruments
/discography/           every release, plus a page for each one
/workshop/              FX Mic Hub + OP-1 creations
/tarot/                 the Tarot Room
/archive/               videos, experiments, writing
/contact/  /press-kit/
```

---

## Changing the words, links and music

Everything lives in **`src/data/`**. Edit a file, push to `main`, and the site rebuilds itself.

| To change… | Edit |
|---|---|
| Tagline, location, social links, menu, **contact email** | `src/data/site.mjs` |
| Biography | `src/data/artist.mjs` |
| The eight sections of the Drift page (her words) | `src/data/drift.mjs` |
| Releases, track lists, album introductions, track stories, artist statements | `src/data/releases.mjs` |
| Instruments on the Altar | `src/data/instruments.mjs` |
| FX Mic Hub + OP-1 projects | `src/data/projects.mjs` |
| Featured YouTube video, archive shelves | `src/data/archive.mjs` |
| The Low Way (her own text) | `src/content/the-low-way.html` |
| Colours, fonts, layout | `public/css/site.css` (tokens at the top) |

### Add a new release

1. Put the cover in `public/images/` as `name.webp` **and** `name.jpg` (700×700).
2. Put each track's MP3 in `public/audio/` (192 kbps is plenty). Don't upload the WAVs: they're far too big.
3. In `src/data/releases.mjs`, copy an existing release, change the values, and put it at the top of the list.

A page appears at `/discography/<slug>/` with the site player, listening links and Bandcamp player (if `bandcampId` is set).

To make an MP3 from a WAV and strip personal metadata:

```sh
ffmpeg -i track.wav -map 0:a:0 -map_metadata -1 -c:a libmp3lame -b:a 192k \
  -metadata title="Track Title" -metadata artist="Nola Drift" -metadata album="Album" track.mp3
```

### Featured video

In `src/data/archive.mjs`, set `videoId` to the part after `watch?v=` in a YouTube link.

### The Low Way book (PDF + EPUB)

`public/downloads/the-low-way.pdf` and `.epub` are made from the same text as the website (`src/content/the-low-way.html` + `src/data/oath.mjs`). After changing either, rebuild the book once on your computer:

```sh
npm install
npx playwright install chromium   # first time only
npm run book
```

Commit the two new files. The site build itself never needs these tools. The FX Mic Hub keeps its own copy in `the-low-way/` of that repo, so copy the two files there too.

### Tarot deck

The Tarot Room uses the card text from the Tarot Oracle project. If the cards change there, run:

```sh
node scripts/import-tarot.mjs /path/to/op1-tarot-reader-for-HK
```

---

## Build and preview locally

Needs Node 18 or newer.

```sh
npm run build     # → dist/
npm run check     # broken links, missing images, titles, alt text
npm run preview   # build and open http://localhost:8080
```

## Deploying

Every push to `main` runs `.github/workflows/deploy.yml`: build, then validate, then publish. If the build or the check fails, nothing is published and the live site stays as it was.

The workflow reads the repository's Pages settings, so the same code works on the github.io preview address and on noladrift.com with no changes.

### First-time setup

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. Re-run the workflow (Actions tab → Deploy to GitHub Pages → Run workflow).
3. The site appears at **https://sammibabe666.github.io/NolaDrift.com/** as a preview, hidden from search engines.

### Moving noladrift.com to this site (when ready)

Right now noladrift.com belongs to the FX Mic Hub repository. GitHub lets only one repository own a domain at a time, so the switch takes three steps:

1. **Hub repo** (`unofficial-TE-FX-mic-hub`): Settings → Pages → Custom domain → **Remove**, and delete its `CNAME` file. The hub then lives at `https://sammibabe666.github.io/unofficial-TE-FX-mic-hub/`. `fx.noladrift.com` already forwards there.
2. **This repo**: Settings → Pages → Custom domain → `noladrift.com` → Save. Tick **Enforce HTTPS** once the certificate is ready (can take a few minutes up to an hour).
3. Re-run this repo's workflow so it rebuilds for the domain: canonical URLs, sitemap, and indexing switched on.

**No Squarespace or DNS changes are needed.** The domain already points at GitHub Pages. Ignore Squarespace's "add the Squarespace Defaults preset" warning: following it would take the site offline.

**Old hub links keep working.** Every old address (`noladrift.com/forge.html`, `/academy.html`, the pack zip downloads, `#fxshare=` links and so on) forwards automatically to the hub's new address. `/the-low-way/` stays exactly where it was.

---

## Credits

Music, words, photographs and artwork by Nola Drift. Fonts: Grenze Gotisch and IM Fell (SIL Open Font License; see `public/fonts/`). Tarot card art: Pamela Colman Smith (1909), public domain. Tarot interpretations: the Tarot Oracle by Nola Drift, after A. E. Waite (1910).

## The Daily Drift (The Daily Omen + Today's Experiment)

Pages: `/daily/` (both, linked from the moth on the threshold), `/omen/`, `/omen/archive/`, `/experiment/`, `/experiment/archive/`. A past day opens as `?d=YYYY-MM-DD`; future days are refused.

Content: `public/data/daily-omens.json` and `public/data/daily-experiments.json` (365 entries each). Code: `public/js/daily-core.mjs` (date logic) and `public/js/daily.mjs` (pages).

**How a day is chosen.** In the visitor's own time zone, take today's calendar date and count the days since `startDate` (2026-12-05 is day 1). Show `entries[count mod entries.length]`. Because days are counted on the calendar, not in hours, reloads, daylight-saving changes and leap days never change the entry. Every entry is shown once before any repeats.

**Adding a second year.** Append 365 new entries to the end of each `entries` list (ids `omen-366` …, `experiment-366` …) **before day 366 (2027-12-05)**, so the archive of the first year stays exactly as it was. Then run `npm run validate-daily && npm run test-daily`.

**Special days** (Halloween, winter collections and so on): add a complete entry under `"specials": { "2027-10-31": { … } }`. It replaces only that date; the rest of the cycle does not move.

**Checks** (also run by the deploy workflow): `npm run validate-daily` checks counts, ids, titles, required fields, allowed symbols, themes, categories and difficulties, and near-duplicate wording. `npm run test-daily` checks the full cycle, leap years, time zones, future locking and specials.

Completed experiments are remembered only in the visitor's browser (`localStorage`), with no accounts.
