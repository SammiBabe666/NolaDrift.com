# NolaDrift.com

The official home of **Nola Drift — haunted comfort music.**

A fast, static website with no frameworks and no dependencies: plain HTML, CSS and a little JavaScript, built by one small Node script and hosted free on GitHub Pages.

```
/                       the threshold (Enter the Drift · Enter the FX Mic Hub)
/drift/                 home
/artist/                the artist
/the-low-way/           the philosophy (same address it had on the hub)
/field-guide/           The Nola Drift Field Guide (+ PDF and EPUB in /downloads/)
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
| Tagline, location, social links, menu (including the *Explore the Drift* group), **contact email** | `src/data/site.mjs` |
| Biography | `src/data/artist.mjs` |
| What's new in the drift (threshold strip, `/updates/`) | `src/data/updates.mjs` (how-to in `MAINTENANCE_GUIDE.md`) |
| The eight sections of the Drift page (her words) | `src/data/drift.mjs` |
| Releases, track lists, album introductions, track stories, artist statements | `src/data/music/releases.json` (written by the music admin) |
| Demos from the Drift | `src/data/music/demos.json` (written by the music admin) |
| Instruments on the Altar | `src/data/altar.json`, from the Gear & Altar Manager in the admin (the introduction and the apps: `src/data/instruments.mjs`) |
| The rooms, and the "Where this leads" links at the foot of each | `src/data/rooms.mjs` |
| FX Mic Hub + OP-1 projects | `src/data/projects.mjs` |
| Featured YouTube video, archive shelves | `src/data/archive.mjs` |
| The Low Way (her own text) | `src/content/the-low-way.html` |
| The Low Way · Parts IX–XV, the three foundations | `src/content/the-low-way-expansion.html` |
| Colours, fonts, layout | `public/css/site.css` (tokens at the top) |
| The sigils (her four hand-drawn marks) and where they appear | `src/sigils.mjs`, `public/images/sigils/` (see *Design language* in `MAINTENANCE_GUIDE.md`) |

### Add a new release or demo

Use the **music admin** (its address is private; it is not linked from this site). It uploads the MP3s and artwork, writes `src/data/music/releases.json` / `demos.json`, previews the pages with the site's own templates, and publishes everything in one commit. See the `nd-music-website-adder-tool` repository for setup.

By hand, if ever needed:

1. Put the cover in `public/images/` as `name.webp` **and** `name.jpg` (700×700).
2. Put each track's MP3 in `public/audio/` (192 kbps is plenty). Don't upload the WAVs: they're far too big.
3. In `src/data/music/releases.json`, copy an existing release, give it a new `id` and `slug`, set `"status": "published"`, change the values, and put it at the top of the list.

A page appears at `/discography/<slug>/` with the site player, listening links and Bandcamp player (if `bandcampId` is set). `node scripts/music-check.mjs` checks the manifests and every file they point at; the deploy stops if it fails, so the live site is never broken by a bad release.

Statuses: `published` (on the site), `scheduled` (on the site from its `date`, picked up by the nightly rebuild), `draft` and `trashed` (kept, not shown; their files live under `private-media/`, which is never deployed).

To make an MP3 from a WAV and strip personal metadata:

```sh
ffmpeg -i track.wav -map 0:a:0 -map_metadata -1 -c:a libmp3lame -b:a 192k \
  -metadata title="Track Title" -metadata artist="Nola Drift" -metadata album="Album" track.mp3
```

### Featured video

In `src/data/archive.mjs`, set `videoId` to the part after `watch?v=` in a YouTube link.

### The Low Way book (PDF + EPUB)

`public/downloads/the-low-way.pdf` and `.epub` are made from the same text as the website (`src/content/the-low-way.html` + `src/data/oath.mjs` + `src/content/the-low-way-expansion.html`). After changing either, rebuild the book once on your computer:

```sh
npm install
npx playwright install chromium   # first time only
npm run book
```

Commit the two new files. The site build itself never needs these tools. The FX Mic Hub keeps its own copy in `the-low-way/` of that repo, so copy the two files there too.

### The Nola Drift Field Guide

The Field Guide is written and built in its own repository,
[Nola-Drift-field-guide-repo-master-manuscript](https://github.com/SammiBabe666/Nola-Drift-field-guide-repo-master-manuscript).
**Don't edit its files here.** To bring a new edition in, check out its release tag and sync:

```sh
git clone --branch v1.0.0 https://github.com/SammiBabe666/Nola-Drift-field-guide-repo-master-manuscript ../field-guide
npm run sync-field-guide -- ../field-guide
npm test
```

The sync copies the manuscript, the pictures and both editions, and records their checksums in
`src/content/field-guide/SOURCE.json`; `npm test` fails if any of them is changed here, or if the
page's words differ from the manuscript. The page layout is `src/field-guide.mjs`; its styles are
the `fg-` rules at the end of `public/css/site.css`. The menu group *Explore the Drift* is in
`src/data/site.mjs`.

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

1. **Hub repo** (`unofficial-TE-FX-mic-hub`): Settings → Pages → Custom domain → **Remove**, and delete its `CNAME` file. The hub later moved to its own subdomain, `https://fx.noladrift.com/` (see below).
2. **This repo**: Settings → Pages → Custom domain → `noladrift.com` → Save. Tick **Enforce HTTPS** once the certificate is ready (can take a few minutes up to an hour).
3. Re-run this repo's workflow so it rebuilds for the domain: canonical URLs, sitemap, and indexing switched on.

**The FX Mic Hub lives at fx.noladrift.com.** Squarespace DNS has a custom record `CNAME fx → sammibabe666.github.io` (no forwarding rule), and the hub repo has a `CNAME` file containing `fx.noladrift.com`. The old github.io address forwards there.

**No other Squarespace or DNS changes are needed.** The domain already points at GitHub Pages. Ignore Squarespace's "add the Squarespace Defaults preset" warning: following it would take the site offline.

**Old hub links keep working.** Every old address (`noladrift.com/forge.html`, `/academy.html`, the pack zip downloads, `#fxshare=` links and so on) forwards automatically to the hub's new address. `/the-low-way/` stays exactly where it was.

---

## Numbers on the site

Never type a count into a page. Every figure comes from `src/data/stats.mjs`:

| Figure | Comes from | Rule |
|---|---|---|
| FX Mic Hub collections, packs, effects, samples | `src/data/hub-collections.json`, a snapshot of the hub's own `assistant/collections.js` | a collection needs a download and a valid pack; a pack needs a config name and 1–4 presets; an effect is a preset slot that isn't "clean signal"; a sample is one white-button sound |
| Releases, tracks | `src/data/music/releases.json` | a release counts once it has a date and tracks |
| Daily entries, tarot cards | `public/data/*.json` | |

The deploy workflow refreshes the hub snapshot on every build (`npm run sync-hub`, or `node scripts/sync-hub-stats.mjs ../unofficial-TE-FX-mic-hub` from a local copy); if the hub can't be reached, the committed snapshot is used. `npm run check` fails if any page states a collection count, card count or track count that disagrees with these sources. The hub counts the same list with the same rules (`hub/stats.js` there), so the two sites always agree.

## Search and sharing

Every page gets its own title, description, canonical URL, Open Graph and X/Twitter tags (with image size and alt text), and structured data: the page and its breadcrumb trail, plus MusicGroup, MusicAlbum/MusicRecording and Article where they fit. Release pages share their cover art. `npm run check` fails on duplicate titles or descriptions, missing sharing tags, relative image URLs, invalid structured data, or a sitemap entry that is missing or not indexable. Sitemap `<lastmod>` dates come from git history of each page's sources.

## Credits

Music, words, photographs and artwork by Nola Drift. Fonts: Grenze Gotisch and IM Fell (SIL Open Font License; see `public/fonts/`). Tarot card art: Pamela Colman Smith (1909), public domain. Tarot interpretations: the Tarot Oracle by Nola Drift, after A. E. Waite (1910).

## The Daily Drift

The Daily Drift (one omen and one experiment a day, 999 of each) lives in its own repository, **`the-daily-drift-tool`**, at https://daily.noladrift.com/ (its old github.io address forwards there). Its content, rotation rules and tests are there.

This site only links to it (`dailyDrift.url` in `src/data/site.mjs`) and keeps the old addresses `/daily/`, `/omen/`, `/omen/archive/`, `/experiment/` and `/experiment/archive/` as forwarding pages (`src/daily.mjs`), so old links still arrive. The older 365-entry version that used to live here was removed in December 2026; see `CHANGELOG_ARCHITECTURE.md`.

## Compliance

Self-audited for intellectual property, licensing and trademark issues on 14 December 2026: see [COMPLIANCE_AUDIT.md](COMPLIANCE_AUDIT.md).

Ring Ritual, which this site introduces, was audited separately for Teenage Engineering code and rewritten from scratch where needed (1.2.1): see [COMPLIANCE-RING-RITUAL.md](COMPLIANCE-RING-RITUAL.md).
