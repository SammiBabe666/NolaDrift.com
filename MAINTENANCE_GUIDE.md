# Maintenance guide

How to look after the three sites. Each one rebuilds and publishes itself when you push to `main`. You never upload files by hand.

| Site | Repository | Publishes |
|---|---|---|
| noladrift.com | `NolaDrift.com` | GitHub Actions: build → check → publish (nothing goes live if a check fails), plus a nightly rebuild |
| daily.noladrift.com | `the-daily-drift-tool` | GitHub Actions: validate → test → build → check → publish, plus an hourly check that publishes the new day as soon as it can after midnight Eastern |
| fx.noladrift.com | `unofficial-TE-FX-mic-hub` | GitHub Pages straight from `main`; the Tests workflow reports problems but can't stop a publish |

## Everyday changes on noladrift.com

**Never type a number into a page.** Counts come from `src/data/stats.mjs`, and the check fails if a page disagrees.

| To change… | Edit |
|---|---|
| Menu, social links, contact email, the Daily Drift link | `src/data/site.mjs` |
| Biography | `src/data/artist.mjs` |
| The Drift page | `src/data/drift.mjs` |
| Releases and tracks | `src/data/music/releases.json` (newest first; written by the music admin) |
| Demos from the Drift | `src/data/music/demos.json` (newest first; written by the music admin) |
| "Now playing in the drift" on the threshold | `src/data/now-playing.json` (set in the music admin; `featured` follows the featured release) |
| The Altar's gear | the **Gear & Altar Manager** in the admin (it writes `src/data/altar.json`; photographs in `public/images/gear/`) |
| The Altar's introduction, and the devices and apps in "Tools of the trade" | `src/data/instruments.mjs` |
| The Workshop (FX Mic Hub card, OP-1 creations, Other Works) | `src/data/projects.mjs` |
| The Archive | `src/data/archive.mjs` |
| What's new in the drift (home page strip and `/updates/`) | `src/data/updates.mjs` |
| The Journal (`/journal/` and its entries) | the music admin's **Journal Manager** (writes `src/data/journal.json`); look: "The Journal" in `site.css`; templates: `src/journal-render.mjs` |
| The Low Way | `src/content/the-low-way.html`, `the-low-way-expansion.html` (then rebuild the book: `npm run book`) |
| Colours and fonts | the tokens at the top of `public/css/site.css` |
| Tarot Room reading cards (the images) | `public/js/tarot-card.js`: editions (colours, fonts) in `EDITIONS`, layouts in `overviewPage`, `featurePage`, `storyPage` |
| Tarot Room save / share panel | `public/js/tarot-save.js` (behaviour), `relicDialog()` in `src/pages.mjs` (wording), `.relic` in `site.css` |
| The rooms list, "The rooms of the house" (threshold), "Wander the house" (/drift/) and "Where this leads" at the foot of each room | `src/data/rooms.mjs` |
| Whispers from the Drift (threshold) | nothing to edit: gathered from the `> ` lines in `src/data/drift.mjs` and `tenets` there (`src/whispers.mjs`) |
| Tarot Room: card of the day, reading journal | `public/js/tarot-journal.js` (behaviour), `tarot()` in `src/pages.mjs` (wording), "The Tarot Room: the card of the day, the journal" in `site.css` |
| A room's atmosphere (its quiet light and drifting motes) | "Room atmospheres" in `site.css` (`.room-<name>`, set from `src/data/rooms.mjs`) |

**Add a release:** use the music admin (its address is kept private, not linked from this site). By hand: put the cover in `public/images/` as `<name>.webp` and `<name>.jpg` (700×700), and the MP3s in `public/audio/`. Then copy a release in `src/data/music/releases.json`, give it a new `id` and `slug`, change it, and put it first.

**Music templates:** the release, discography, demos and featured-music markup lives in `src/music-pages.mjs` and `src/render-core.mjs`, which must stay free of `node:` imports: the build publishes them at `/_admin/` for the admin's preview, and `scripts/admin-preview-check.mjs` fails the deploy if they stop matching the built pages. Its page appears at `/discography/<slug>/`. The README has the ffmpeg line for making MP3s without personal metadata.

**Add a "What's new" update:** use the music admin's What's New section (or tick "Also post to What's New" when publishing music). By hand: open `src/data/updates.json`, copy one of the entries, give it a new `id`, and change it: `date` (the day it went live, `YYYY-MM-DD`), `title`, `text` (one sentence), `category` (one of the keys at the top of that file), `url` (a path like `/demos/` or a full address) and, if you like, `image` (a picture in `public/images/` with both `.jpg` and `.webp`, written without the extension) with `alt`. Order doesn't matter: the threshold shows the three newest and `/updates/` lists them all, newest first. Only add things that are already live. `npm test` fails on a bad date, an unknown category, a missing picture or a link that leads nowhere. To add a new kind of update, add it to `categories` (a label and a small symbol) and give it a colour in `public/css/site.css` next to `.wn-music`.

**The Journal.** Write, edit and publish entries in the music admin's **Journal Manager**: it writes `src/data/journal.json` (published entries only) and the entry's one What's new announcement (`category: "journal"`, `about: "ND-J-…"`). Drafts, unpublished and trashed entries, every earlier version (`journal/versions/`) and the backups made before deleting one for good (`journal/deleted/`) are in the private vault, never in this public repository; `npm run check` fails if a non-published entry ever appears here. Each entry has a permanent id (`ND-J-001`…) and its own page at `/journal/<slug>/`; if a published entry's address changes, the old one forwards (`formerSlugs`). The writing is HTML restricted by `src/journal-html.mjs` (paragraphs, headings, bold, italic, quotes, links, lists, line and section breaks); the build refuses anything else. The same file is in the admin (`public/js/journal-html.js`): keep them identical. The parchment is `public/images/journal/parchment-tile.*`, made from Nola Drift's own parchment image (`src/content/journal/parchment-original.jpg`): its middle, with the large-scale shading evened out and the edges blended so it repeats without a seam; it is shown at its own size and never stretched. The notebook at the top of `/journal/` is `public/images/journal/notebook-lg.*` (her photo, location data removed). The sharing card used when an entry has no picture of its own is `public/images/journal/journal-share.jpg` (1200×630). Analytics: each entry's page view carries `content_group: journal`, `journal_entry_id` and `journal_entry_number` (pushed to the dataLayer before GTM loads, so no extra page view), and a `journal_open` event says where a reader came from (`journal_from`: `whats-new`, `journal-contents`, `journal-latest`). In GTM, add `journal_entry_id` as a Data Layer Variable to see entries in reports, and `^journal_` to the Custom Event trigger beside `^drift_`.

**The Scriptorium** (`/scriptorium/`): hum, and it becomes a GRAVEDRIFT pattern. Page and wording: `src/scriptorium.mjs`; behaviour: `public/js/scriptorium.js`; listening and the FM-1's commands: `public/js/scriptorium-core.js`; look: `public/css/scriptorium.css`. Nothing is uploaded. If GRAVEDRIFT ever changes how it stores a pattern (`firmware/src/bank_store.c`, `BK_VER`), `packPattern` here has to change with it. `npm run check:scriptorium` tests it.

**Add a page:**
1. Write a function in `src/pages.mjs` that returns `{ path, title, description, body, sources }`. Build `body` from the helpers in `src/lib.mjs` (`pageHero`, `pic`, cards, `audioPlayer`, `video`…) so it matches the rest of the site.
2. Add it to the list in `allPages()` at the bottom of that file.
3. If it belongs in the menu, add `{ path, label }` to `nav` in `src/data/site.mjs`, either at the top level or inside the *Explore the Drift* group's `items` (an optional `note` shows a small line under it).

The sitemap, sharing tags and structured data come automatically. The check fails if the title or description repeats another page's.

**The Facebook invitation.** The card directly beneath Dispatches from the Drift on the threshold, and nowhere else (`npm run check` fails if it moves or appears twice). Words and link: `facebookInvite` in `src/dispatches-render.mjs`; look: "The Facebook invitation" in `site.css`; behaviour: `public/js/dispatches.js`. Analytics: `facebook_dispatches_impression` (once per page view, when half the card is on screen) and `facebook_dispatches_click`, both with `page_location` and `placement` (`below_dispatches`). They are sent with `gtag('event', …)` to the Google tag inside GTM-NVW5WT8J, so they reach Google Analytics without a trigger: don't add a `facebook_` trigger in GTM, or they would be counted twice. To see `placement` in reports, add it in Google Analytics as an event-scoped custom dimension.

**Live on Twitch.** The video is currently switched off, leaving the card and its follow button: `showVideo` in `src/twitch.mjs` (`true` brings it back; until then the admin's choice of video shows nowhere). The card and video directly beneath "Now playing in the drift" on the threshold. Words, channel link and the fallback video: `twitch` in `src/twitch.mjs`. The video itself is chosen in the admin (What's New → Live on Twitch): `public/js/twitch.js` asks the `nd-viewing-room` Worker which one on every visit and puts it into this same player, so nothing is rebuilt. The `video` in the file only plays when the Worker doesn't answer. Twitch deletes past broadcasts after a while (a Highlight stays), and the player then shows an error. The card shares the Facebook invitation's `.fbi-*` shape in `site.css`; the purple and the video are `.tw-*`.

**Download tracking.** `public/js/downloads.js` (on every page through `layout()` and `bare()`) sends one `nd_download` event to Google Tag Manager for every download: the PDFs and EPUBs, the Drift Glyphs font, and files made in the browser (Tarot reading cards, Decoder images). Site files send their file name; files made in the browser send only the room that made them (`tarot-room`, `drift-decoder`…), never anything a visitor typed. It is the same script as the FX Mic Hub's `hub/downloads.js`, so in Google Analytics one event covers both sites (`download_site` tells them apart).

**Google indexing rules** (enforced by `npm run check`; see "Indexing" in `scripts/check.mjs`). Every built page is one of three kinds:
- **Indexable** (almost every page): no `noindex`, its canonical is its own address with a trailing slash, it is in `sitemap.xml`, and at least one other page links to it. A new page gets all of this from `layout()` and `allPages()`; just make sure something links to it (the menu, a thread, or a card).
- **Forwarding** (an old address that moved, like `/daily/` or the old hub `.html` files): give the page `forwardTo: '<new address>'` and `noSitemap: true`, plus the meta refresh. Its canonical becomes the destination and it carries no `noindex`, so Google treats it as a redirect. GitHub Pages can't send real 301s; this is the closest thing. Link to the destination directly, never to the forwarding page.
- **Never found** (only `404.html` today): `noindex: true`, and add the file to `NOINDEX_OK` in `scripts/check.mjs` so the check knows it's on purpose.

A file that moved inside the site (a renamed PDF, say) goes in `MOVED_FILES` in `src/pages.mjs`: the 404 page then sends visitors to its new address. Never forward a missing address to the homepage.

**The Tarot Room's reading cards.** When a reading finishes, `public/js/tarot.js` makes a frozen snapshot of it (the cards, their order, orientation, positions and the exact text shown) and hands it to `tarot-save.js`. “Save your reading” opens a panel that draws the snapshot with `tarot-card.js` on a `<canvas>`, in the visitor's browser: nothing is uploaded or stored. Two editions (I · The Midnight Oracle, II · The Forgotten Archive) and two shapes: Portrait 4:5 (1080×1350: an overview, then one image per card) and Story 9:16 (1080×1920, everything on one image). Text is never shrunk below a readable size; a page that needs more room grows taller instead. The card art is the public-domain Rider-Waite-Smith deck already in `public/images/tarot/`; the parchment and the damaged-plate look are drawn in code, and the signature is Nola Drift's own lettering (`public/images/nola-drift-blackletter.png`). Analytics events: `tarot_reading_complete`, `tarot_card_preview`, `tarot_card_save`, `tarot_card_share`, carrying only the edition, shape, page count and method, never the reading or the visitor's note. After changing any of it, run `npm run build && npm run check:tarot-cards` and look at the images it writes to `/tmp/tarot-cards`.

**Rooms and threads.** Every room is listed once in `src/data/rooms.mjs`. `threads` says which rooms each page opens onto, with one short line for each; `layout()` puts them at the foot of the page as "Where this leads" (a page can pass `threads: false` to leave them out, or its own list). Every release page shares `releaseThreads`. Keep the lines true to what is on the site: never which instrument made which track, never unreleased or future work, never a typed number. `layout()` also gives each room's `<body>` a `room-<name>` class, which sets its atmosphere in `site.css`.

**Whispers from the Drift** (the threshold) repeat lines already on the site and link each back to its room: the highlighted `> ` lines of the Drift page and the six Low Way lines. Change those and the whispers follow. A different one is shown on every visit (at random, never the one that browser saw last); "another whisper" turns to the next. They never change on their own, so nothing moves under someone reading. Without JavaScript the first three show.

**The Tarot Room's card of the day and journal** (`public/js/tarot-journal.js`). The card of the day is chosen from the visitor's own date, so everyone on the same date meets the same card; nothing is stored. "Keep this reading in your journal" saves the finished reading and an optional reflection in the browser's own storage (`nd_tarot_journal`, the newest 40); nothing is uploaded, and each entry can be forgotten or the whole journal cleared. If the browser blocks storage the journal says so and the room works as before. Analytics: `tarot_journal_keep` with `tarot_note` (`yes`/`no`) only, never the reading or the note.

**Never change a public address.** If you must, keep the old one as a forwarding page, the way `src/daily.mjs` does for the old Daily Drift addresses.

## Everyday changes on the Daily Drift

- Entries are blocks in `content/omens/*.md` and `content/experiments/*.md`. **Don't reorder or delete entries that have already appeared**, because the order is the calendar. Fix wording in place. To keep a link after renaming an entry, add `slug: the-old-slug`.
- Each collection must have exactly 999 entries. `npm run validate` checks that, plus every field, duplicates, near-duplicate wording and the safety rules for experiments.

## Everyday changes on the hub

- **Every collection is listed once, in `assistant/collections.js`.** The counts, Download All, the Installation Assistant and ND FX Maker all read it.
- Any count in a page goes in a span: `<span data-stat="packs">27</span>`, or `<span data-stat-word="collections">thirteen</span>` for the word. The browser fills in the live number, and `node tests/stats.test.js` checks the written-in fallback.
- A new page needs its own `<link rel="canonical" href="https://fx.noladrift.com/<file>.html">` right after its description, or the test fails.
- After adding a collection, noladrift.com picks up the new figures on its next build (push anything, or wait for the nightly run).

## Everyday changes on the Observatory

- The Observatory (`/observatory/`) is built in its own repository, [Nola-Drift-Observatory-](https://github.com/SammiBabe666/Nola-Drift-Observatory-). Entries, relationships and its code live there. **Don't edit `public/observatory/` here**, because the next sync replaces it.
- To publish changes made there: clone it next to this repo (`../Nola-Drift-Observatory-`), pull, then run `npm run sync-observatory` here. It builds the Observatory through this site's own layout (`src/lib.mjs`), so its header, menu and footer always match, and copies the result into `public/observatory/`. Then `npm test`, commit and push.
- Its pages are added to `sitemap.xml` automatically from `public/observatory/data/routes.json`.

## The Gallery of the Drift

The gallery section on **/drift/** (`#gallery`, after the Contact chapter) shows her photographs in the order she sets, each with its own caption.

* **Add, caption, replace, reorder, unpublish or delete photos in the music admin → Gallery Manager.** It writes `src/data/gallery.json` and the files in `public/images/gallery/` in one commit.
* **What is public:** `src/data/gallery.json` only ever holds *published* photos. Drafts, trashed photos and the full-size originals stay in the private vault (`drafts/gallery.json`, `media/images/gallery/…`, `originals/gallery/…`). `scripts/check.mjs` stops the deploy if anything else appears here.
* **Files per photo:** `<name>.jpg/.webp` (at most 2000 px on the long side, opened in the lightbox) and `<name>-sm.jpg/.webp` (at most 800 px wide, shown in the gallery). Nothing is cropped. The admin makes them in the browser and strips every bit of metadata (location, camera, dates) first.
* **Code:** `src/gallery-render.mjs` (the section, shared with the admin preview at `/_admin/`), `src/data/gallery.mjs` (loads the manifest), `public/js/gallery.js` (the lightbox; photos still open without it), styles under "Gallery of the Drift" at the end of `public/css/site.css`.
* **Checks:** `scripts/music-check.mjs` (every size exists and is a real JPEG/WebP), `scripts/check.mjs` (only published photos, shown in order, sizes reserved), `scripts/admin-preview-check.mjs` (the admin preview matches the built page).

## The Shrine of the Old Ones

`/shrine/` and one page per prayer (`/shrine/<slug>/`). **Run it from the music admin → Shrine of the Old Ones (Prayer Manager).** It writes `src/data/shrine.json` and the files in `public/images/prayers/` and `public/audio/prayers/`.

* **What is public:** only published prayers. Drafts, trashed prayers and full-size originals stay in the private vault.
* **The founding prayer** (`founding: true`) is always on the site and always first: the checks fail otherwise.
* **The altar** at the top is her own photograph, `public/images/shrine/altar.*` (whole, never cropped), with a square (`altar-sq`, for What's new and the player) and a sharing size (`altar-share.jpg`). The photograph as she sent it, minus hidden details: `src/content/shrine/altar-original.jpg`.
* **Code:** `src/shrine-render.mjs` (templates, shared with the admin preview at `/_admin/`), `src/shrine.mjs` (pages), `src/data/shrine.mjs` (loads the manifest), `public/js/shrine-card.js` (the downloadable cards, drawn in the visitor's browser), styles under "The Shrine of the Old Ones" in `site.css`.
* **Checks:** `scripts/music-check.mjs` (files are real), `scripts/check.mjs` (every prayer complete, in the sitemap, the room reachable), `scripts/admin-preview-check.mjs` (previews match).
* **Analytics:** pages carry `content_group: shrine` and `prayer_id`; a saved card sends `nd_download` with `download_item: prayer-card`.

## The OP-1 Archive

The SAMMIBABE Collection in the Workshop (`/workshop/#op-1-archive`). **Run it from the music admin → OP-1 Archive.** It writes `src/data/op1-archive.json` and the files.

* **Files:** `public/downloads/op1/<name>/` (the originals, never changed), previews in `public/audio/op1/`, pictures in `public/images/op1/`. The ZIPs are made by `build.mjs` at every build and never committed.
* **Hosted or external:** a resource with files is hosted here; one without links to its OP-1.fun page and says so. Only host sounds that are hers to give away.
* **Links:** every resource has its own, `/workshop/#op1-<name>`. The FX Mic hub's works page links to a few of these and to `/downloads/op1/sammibabe-op-1-archive.zip`.
* **Code:** `src/data/op1.mjs` (data and bundles), `src/op1-render.mjs` (the section), `public/js/op1-archive.js` (search, filters, previews), styles under "The OP-1 Archive" in `site.css`.
* **Check:** `scripts/op1-check.mjs` compares every file with its recorded fingerprint, opens each ZIP and accepts only OP-1.fun links on the SAMMIBABE profile. The deploy stops if anything is off.

A *What's new* entry with `links` (buttons) is shown as a longer announcement: its text may have paragraphs, with a blank line between them.

## Design language

The look of noladrift.com rests on a few things that repeat everywhere. Keep new pages inside them.

- **Colour:** near-black (`--void`), charcoal, deep midnight violet, muted silver text, desaturated lavender for links and glows, dark crimson for accents. The tokens are at the top of `public/css/site.css`. The hub's orange (`--signal`) only belongs to the machines.
- **Type:** Grenze Gotisch (blackletter) for the wordmark and display moments, IM Fell for headings and her words, monospace in lowercase with wide spacing for small labels, the system sans for reading text.
- **Texture:** the film grain over every page, soft violet and midnight-blue gradients, thin silver lines (`--line`), slow easing (`--ease`).
- **The moth:** the first motif. It marks the way to the Daily Drift on the threshold and sits above page titles and in the footer.
- **The sigils:** the second motif. Four hand-drawn marks by Nola Drift, traced from her ink and pencil drawings:

  | Sigil | Name in code | The drawing |
  |---|---|---|
  | The Radiant Eye | `radiant` | a small eye within a crescent, crowned by a beaded staff and ringed by rays |
  | The Descent | `descent` | a crescent on a staff, a rising triangle and a downward triangle, with four forked marks |
  | The Vessel | `vessel` | a crescent cup holding a small triangle, a staff that breaks into a star and runs long below |
  | The Watcher | `watcher` | a thorned inverted triangle crossed by a staff, with an open eye at its heart |

  **Where they are now:**
  - The threshold: the Watcher above the wordmark, and all four in a row at the foot of the page.
  - Every page title: one sigil stands very faintly behind it (`pageHero({ …, mark: 'descent' })`; leave `mark` out and one is picked from the page, or `mark: false` for none).
  - The footer of every page: two sigils either side of the moth.
  - The 404 page: the Watcher in place of the moth, slowly breathing.

  **How to use them:** in a page template, `sigil('watcher', 'sigil my-class')` from `src/lib.mjs`. They draw in `currentColor`, so colour them with CSS (`--silver-dim`, `--silver` or `--lavender`). Keep them quiet: never bright, never crimson or orange, never moving faster than a slow breath, and always decorative (the helper marks them `aria-hidden`), so never the only way something is said. Their styles are in the "The sigils" section near the end of `site.css`.

  **Files:** `public/images/sigils/` holds each sigil as its own SVG (black on transparent, for print, merch or the press kit) and `sigils.svg`, the one sprite the pages draw from. Names and descriptions live in `src/sigils.mjs`. To add a new sigil: trace it to a single filled path, add its `<symbol id="sigil-NAME">` to `sigils.svg`, its own `NAME.svg`, and an entry in `src/sigils.mjs`.

- **The glyphs:** the third motif. Nola Drift's hand-drawn script: 52 invented characters, written one to a square on a sheet of graph paper in ink and traced to vectors. They are not an alphabet and spell nothing. They work as texture and inscription, the feeling of a language just out of reach.

  **Where they are now:**
  - Behind every page, the threshold included: a still, very faint scatter of glyphs (the drift), mostly in the margins either side of the reading column, slowly surfacing and fading. On the threshold it rests on the edges of the two doors.
  - Under every page title: a line of seven glyphs, an inscription.
  - Beside every section's small label (the eyebrow above a section heading): one glyph.
  - The footer of every page: a line of eleven glyphs above the seals. The threshold foot: a line of nine.

  Each page always gets the same glyphs in the same places (picked from its address), so they feel placed, not shuffled.

  **How to use them:** in a page template, from `src/lib.mjs`:
  - `glyph(7, 'glyph my-class')`: one glyph, by number (1 to 52).
  - `glyphLine(seed, count, 'glyph-line my-class')`: an inscription of `count` different glyphs, chosen by `seed` (use the page's address).
  - `glyphField(seed, count)`: the drift. `layout()` already adds it to every page; only bare pages need it by hand.
  - `glyphFor(word)`: a glyph number picked from a word.

  They draw in `currentColor`, like the sigils, and follow the same rules: quiet, silver or lavender at low opacity, never moving faster than a slow breath, always decorative (`aria-hidden`), never the only way something is said. They stand still for visitors who ask for reduced motion and are left out of print. Their styles are in "The glyphs" section at the end of `site.css`.

  **Files:** `public/images/glyphs/` holds `glyphs.svg` (the one sprite the pages draw from, `#glyph-01` … `#glyph-52`), each glyph as its own SVG (`glyph-01.svg` …, black on transparent, for print, merch or the press kit) and `glyphs-sheet.svg` with all 52 together. Every glyph sits in a 100 × 100 square at the size it was written, so they line up like letters. To add glyphs: trace each to a filled path in a 100 × 100 square, add its `<symbol id="glyph-NN">` to `glyphs.svg` and its own file, and raise `GLYPH_COUNT` in `src/glyphs.mjs`.

## The Low Way — The Parallel Manuscript (editions)

One philosophy, two written forms, one source. The words live only in the four content files
(`src/content/the-low-way.html` I–VII, `src/data/oath.mjs` VIII, `src/content/the-low-way-expansion.html`
IX–XV, `src/content/the-low-way-written-language.html` XVI). From them:

- `src/low-way-manuscript.mjs` makes the shared structure: every heading, paragraph, list item and cell gets an
  English twin (`.pe`) and a Drift Glyph twin (`.pg`), plus the sealed Oath that closes the manuscript (signature:
  the blackletter wordmark; sigil: the Watcher). The glyph twin is the same text set in the Drift Glyphs font, so
  it can never differ from the English; the long dash is drawn with the pause mark (approved 2026-12-13); the label
  dot (·) and her ✦ ornaments have no glyph and stay as they are.
- The website (`/the-low-way/`) shows three reading modes: English (default), Parallel (side by side from 48rem,
  stacked pairs on phones) and Drift Glyphs. The choice is remembered; `?edition=parallel|glyph|english` links to
  one. Switching keeps the reader on the same passage.
- `npm run book` (scripts/make-book.mjs) prints three PDFs: the Parallel Manuscript (A4, two columns on
  parchment), the English Edition (A5) and the Drift Glyph Edition (A5), and writes the English EPUB; names in
  `src/data/low-way-edition.mjs`; `the-low-way.pdf/.epub` are copies of the English Edition so old links work.
  PDFs embed Drift Glyphs. **No EPUB for the Parallel Manuscript or the Drift Glyph Edition** (decided
  2026-12-14): reading apps often swap a book's own font for theirs, and the glyph text then shows as plain
  English, twice. The generator can still make them (give the edition an `epub` name) if that changes.
- Edition number and date: `src/data/low-way-edition.mjs` (shown on the page, title pages, colophons, metadata).
  **New edition:** change the words → raise `number`, set `date`, add a `history` line → copy the current files
  into `public/downloads/archive/` with versioned names → `npm run book` → checks below.
- Checks: `npm run check:drift` (every passage paired with an identical glyph twin, every part present, editions
  built and linked, GTM present) and `python3 scripts/book-check.py` (opens every PDF and EPUB and finds every
  passage, twice in the parallel edition, the Oath complete, the tenets once per column). EPUBs are also validated
  with EPUBCheck (`pip install epubcheck`).

**Version history:** 2.0 (2026-12-13) the Parallel Manuscript, English and Drift Glyph editions · 1.1 (2026-12-13)
Part XVI added · 1.0 (2026-12-12) Parts I–XV and the Oath. Earlier files: `public/downloads/archive/`.
The Field Guide's own chapter on The Low Way (seven tenets) is a separate, shorter book and is left as written
(decided by Nola Drift, 2026-12-13); the full document above is the authoritative Low Way.

**Low Way events** (dataLayer → GTM-NVW5WT8J): `low_way_english_view`, `low_way_parallel_view`,
`low_way_glyph_view` (on load and on each switch: `arrival`, `layout`), `low_way_pdf_download` /
`low_way_epub_download` (Parallel Manuscript files), `low_way_english_download`, `low_way_glyph_download`
(those editions, `file_format`), `low_way_font_download`, `low_way_section_navigation` (`section_id`), plus
`drift_low_way_alphabet` for Part XVI. Add `^low_way_` to the GTM Custom Event trigger beside `^drift_`.

## The Drift Glyph Alphabet, the Decoder and the font

Nola Drift's alphabet, chosen and approved by her from her hand-drawn page of glyphs. Seven parts, kept apart:

| Part | Where | Notes |
|---|---|---|
| Glyph library | `alphabet/glyphs/`, `alphabet/source/` | Traced from her page; never redrawn. See `alphabet/README.md`. |
| Mapping (the one source) | `alphabet/mapping.json` | Which glyph is which character, statuses, code points. |
| Translation engine | `public/js/drift-script.mjs` | Used by the build (Node) and the browser alike. |
| Hidden message registry | `src/data/inscriptions.mjs` | Every inscription: id, message, page, slot, discovery, visibility. |
| Decoder interface | `src/decoder.mjs`, `public/js/decoder.mjs` | `/decoder/`: alphabet archive, decoder, message laboratory, hidden message archive, font studio. |
| Analytics | `public/js/drift-analytics.mjs` (+ `inscriptions.mjs`, `low-way-alphabet.mjs`) | dataLayer events through GTM-NVW5WT8J. |
| Low Way integration | `src/content/the-low-way-written-language.html`, `src/low-way-language.mjs` | Part XVI; chart and examples generated from the mapping. Also in the PDF/EPUB (`npm run book`). |

**The Northern dialect** is her second script, written in marker, with its own decoder at `/decoder/northern/`. It uses the same engine, page code and behaviour as the first; each script is described once in `SCRIPTS` in `src/decoder.mjs`.

| Part | Where |
|---|---|
| Strokes and mapping | `alphabet/northern/strokes.json`, `alphabet/northern/mapping.json` (code points U+E200 to U+E230, apart from the first script) |
| Outlines | `alphabet/northern/glyphs/`, drawn by `alphabet/northern/tools/draw_northern.py` |
| Font | `font/northern/` (`npm run font:northern`, then `npm run font:northern:test`); raise `version` in its `source/fontinfo.json` for a new release |
| Messages | `src/data/inscriptions.mjs`, entries with `script: 'northern'` |
| Downloads | `public/downloads/northern-drift-glyphs/`, web font `public/fonts/northern-drift-glyphs.woff2` |

To swap two letters, swap their `glyph` values in `alphabet/northern/mapping.json`. To redraw one, change its strokes. Then rebuild the font.

The font project is in `font/` (see `font/README.md`). The site's own copy of the web font is `public/fonts/drift-glyphs.woff2`; downloads are in `public/downloads/drift-glyphs/`.

**Hidden inscriptions.** Add, move, edit or hide one in `src/data/inscriptions.mjs` only; pages are never edited by hand. `slot` says where: `hero` (replaces the glyph line under the title), `end`, `footer`, `after:ID` / `before:ID` (any element with that id, e.g. a heading). `discovery`: `visible`, `hover` (faint until pointed at), `veiled` (nearly invisible until its section is hovered). `visibility`: `live` (page + Decoder archive), `page`, `archive` (Decoder only), `hidden`. The build fails if an inscription has a character with no glyph, a duplicate id, or can't be placed. The English never reaches the browser: pages and `/data/drift-inscriptions.json` carry glyphs only. Keep them off navigation and away from anything a visitor needs.

Pages with inscriptions now: the threshold (foot), /the-low-way/ (beside the Coven, after "rest, joy" and "becoming yourself"), /altar/, /tarot/, /field-guide/, /drift/ (footer), /sound/, /discography/, /demos/, /artist/ (footer), /archive/, the 404 page, /decoder/. The Observatory (its own repo) and daily.noladrift.com (its own repo) have none yet.

**Analytics.** Events pushed to the dataLayer (never anything a visitor types):

| Event | When | Parameters |
|---|---|---|
| `drift_decoder_view` | /decoder/ or /decoder/northern/ opens (`drift_page` says which) | `entry` (site, outside, inscription-link) |
| `drift_alphabet_view` | the alphabet archive is first seen | — |
| `drift_glyph_select` | a glyph is chosen in the archive | `character_id`, `glyph_id`, `character_kind` |
| `drift_encode` / `drift_decode` | after 1.5 s without typing, once per distinct input | `input_method`, `length_band`, `unsupported_count` / `unknown_count` |
| `drift_message_copy` | copy glyphs / translation | `copy_type`, `copy_source` |
| `drift_image_download` / `drift_svg_download` | laboratory downloads (PNG: saved to Photos via the share sheet, press-and-hold, download, or shared) | `glyph_count_band`, `parchment`, `manuscript`, `alternates`; PNG also `save_method`, `device` |
| `drift_archive_open` | reveal, decipher, or a correct reading in the archive | `message_id`, `interaction_type` |
| `drift_hidden_message_found` | an inscription is found (once per inscription per visit) | `message_id`, `discovery_method`, `interaction_type` |
| `drift_low_way_alphabet` | Part XVI of The Low Way comes into view | `arrival` |
| `drift_font_studio_view` | the font studio is first seen | — |
| `drift_font_preview` | first use of the studio's preview | `control` |
| `drift_font_download` / `drift_font_package_download` | a font file / the ZIP | `file_format`, `file_name` |
| `drift_font_install_guide` | the install guide is opened (page or PDF) | `file_format` |
| `drift_font_specimen_download` | the alphabet reference PDF | `file_format`, `file_name` |

All carry `drift_page`. **In Google Tag Manager** (once): add a trigger *Custom Event*, event name `^drift_` with *Use regex matching*; add Data Layer Variables for the parameters above; add a *Google Analytics: GA4 Event* tag with *Event Name* `{{Event}}` and those parameters, fired by that trigger; Preview, check in GA4 DebugView, Publish. The container's consent settings apply as they do to the Tarot Room's events.

**Changing anything in the alphabet** follows `alphabet/README.md`: mapping → trace → `npm run font` (new version) → `npm run book` → `npm test` → `npm run check:drift` → `npm run font:test`.

## Google Tag Manager (required on every page)

**Every new Nola Drift webpage must include the existing Google Tag Manager container `GTM-NVW5WT8J`. No new page is published without it.** Use that one container everywhere. Never create another container, add a second copy, or add a direct Google Analytics (`gtag.js`) tag: Analytics is configured inside the container.

The official installation has two parts: the script as high in `<head>` as possible, and the `<noscript>` iframe immediately after the opening `<body>` tag. Where each site gets it:

| Site | Where the tag lives | New pages |
| --- | --- | --- |
| noladrift.com | `gtmHead()` and `gtmBody()` in `src/lib.mjs`, used by `layout()` and `bare()` | automatic, as long as the page uses `layout()` or `bare()` |
| noladrift.com/observatory/ | built through this site's `layout()` by `npm run sync-observatory` | automatic |
| daily.noladrift.com | `GTM_HEAD` and `GTM_BODY` in `src/build.mjs` of the-daily-drift-tool, used by `html()` | automatic |
| fx.noladrift.com | written into each page of unofficial-TE-FX-mic-hub | **add both parts by hand**; copy them from `index.html` |

**Consent (Google Consent Mode v2).** Before the GTM snippet, every page runs the same consent-defaults snippet (`consentDefaults()` in `src/lib.mjs`; the identical text is in the Daily Drift's `src/build.mjs` and at the top of every hub page). Visitors in the EU/EEA, the UK and Switzerland start with analytics and ad storage **denied**; everyone else starts **granted**, as before. The banner, `public/js/consent.js`, appears for visitors whose browser uses a European time zone and haven't chosen yet, and whenever someone presses a "privacy choices" link (every footer has one; the script adds one to a footer that doesn't). The choice is saved in the `nd_consent` cookie for `.noladrift.com`, so it covers every Nola Drift site, and is sent as a consent update plus the `nd_consent_update` dataLayer event. Declining also deletes existing `_ga` cookies. **The Daily Drift (`site/js/consent.js`) and the hub (`hub/consent.js`) keep copies of `consent.js`: change all three together.** On the hub, a new page needs the consent snippet, the GTM snippet, the GTM noscript and `<script src="/hub/consent.js?v=2" data-theme="auto" defer></script>` before `</body>`. Copy them all from `index.html`.

Left untagged on purpose: instant redirect pages (`http-equiv="refresh"`), because tagging them would count one visit twice, and Google's site-verification file (`public/google…html`), which must stay exactly as Google issued it.

Each repository's checks enforce the standard: `npm test` here, `npm test` in the Daily Drift, `node tests/gtm.test.js` in the hub and the unit tests in the Observatory. They fail if a page is missing the script or the noscript, has either twice, has them in the wrong place, or carries another container or Analytics ID.

## Running the checks

Each repository needs Node 18 or newer and nothing else installed, except for the browser checks.

**noladrift.com**

```sh
npm test                 # build + check: links, assets, metadata, counts, sitemap
npm run check:browser    # every page in Chromium at 320/390/1440 px (after a build)
npm run check:tarot-cards # the Tarot Room's reading cards in Chromium; writes every image to /tmp/tarot-cards
npm run preview          # build and open http://localhost:8080
```

`check:browser` needs Playwright once: `npm install && npx playwright install chromium`. To use an installed Chrome instead, run `CHROME=/path/to/chrome npm run check:browser`.

**Daily Drift**

```sh
npm test                 # validate content + date tests + build + check the built site
npm run audit            # rewrites AUDIT.md: theme balance, repeated phrases
DAILY_DATE=2027-03-14 npm run build   # build as if it were that day
node scripts/browser-test.mjs         # browser checks (needs Playwright)
```

**Hub**

```sh
for t in tests/*.test.js; do node "$t"; done   # all unit tests (CI runs these too)
node tests/browser-e2e.js                      # and the other *-e2e.js: real Chrome
```

## Troubleshooting

| Symptom | Likely cause | What to do |
|---|---|---|
| A push didn't change the live site | The build or a check failed, so nothing was published. | Open the repository's **Actions** tab and read the red step. Fix it and push again. The live site stays on the last good version in the meantime. |
| "counts disagree" in the noladrift.com check | A page has a typed number, or the hub changed. | Replace the typed number with one from `stats.mjs`. If the hub is right and the snapshot is old, run `npm run sync-hub`. |
| A hub figure looks wrong | A word or number in the HTML isn't wired to `data-stat`. | Run `node tests/stats.test.js`; it names the line. |
| The Daily Drift shows yesterday | Before about 01:20 Eastern the new day may not be published yet, or GitHub skipped several hourly runs. | The page corrects itself in the browser (on opening, and whenever the tab comes back into view). If it persists without JavaScript, re-run the workflow from the Actions tab (Run workflow); `daily.noladrift.com/data/built.json` shows the day that is live. |
| The noladrift.com or fx.noladrift.com domain stops working | The Pages custom domain or the DNS record changed. | See "Moving noladrift.com" in the README. Don't apply Squarespace's "defaults" preset. |
| The Daily Drift's sharing links or sitemap contain the folder name twice | `SITE_URL` handling regressed. | `npm run check` in that repo fails on this; see `src/build.mjs` near `ORIGIN`. |

## The House Builder

Rooms and pages made in the admin's House Builder are data, never code: `src/data/house/` (`index.json`, `pages/<id>.json`, `media.json`) and their files in `public/{images,audio,video,downloads}/house/`. Only published pages are ever here; drafts, versions and unused files are in the private vault. Don't edit these by hand; if you must, the build refuses anything `src/house-schema.mjs` would not write itself.

* `src/house-schema.mjs`: what a page may contain (the same file as the admin's `public/js/house-schema.js`; keep them identical).
* `src/house-render.mjs` + `public/css/house.css`: how every page and block is drawn. Also published at `/_admin/` for the admin's preview.
* `src/data/house.mjs`: loads and checks the data. `src/house.mjs`: pages, forwarding addresses, links that follow moved pages, and the additions to the ready-made Observatory (`dressObservatory`, done on the built copy only).
* `src/lib.mjs` and `src/pages.mjs` add her rooms to the menus, the room tiles and the foot of older rooms. With no House data, every page is exactly as it was without the House Builder.
* `scripts/house-check.mjs` (run by `check.mjs`): each page built, listed or hidden as chosen, every file real.

A new kind of block needs three things: a line in `BLOCKS` (schema), a function in `DRAW` (render), and its form in the admin's `house-blocks.js`. A room added in `rooms.mjs` can hold House Builder pages automatically.
