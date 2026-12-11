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
| Releases and tracks | `src/data/releases.mjs` (newest first) |
| The Altar | `src/data/instruments.mjs` |
| The Workshop (FX Mic Hub card, OP-1 creations, Other Works) | `src/data/projects.mjs` |
| The Archive | `src/data/archive.mjs` |
| What's new in the drift (home page strip and `/updates/`) | `src/data/updates.mjs` |
| The Low Way | `src/content/the-low-way.html`, `the-low-way-expansion.html` (then rebuild the book: `npm run book`) |
| Colours and fonts | the tokens at the top of `public/css/site.css` |

**Add a release:** put the cover in `public/images/` as `<name>.webp` and `<name>.jpg` (700×700), and the MP3s in `public/audio/`. Then copy a release in `releases.mjs`, change it, and put it first. Its page appears at `/discography/<slug>/`. The README has the ffmpeg line for making MP3s without personal metadata.

**Add a "What's new" update:** open `src/data/updates.mjs`, copy one of the blocks and change it: `date` (the day it went live, `YYYY-MM-DD`), `title`, `text` (one sentence), `category` (one of the keys at the top of that file), `url` (a path like `/demos/` or a full address) and, if you like, `image` (a picture in `public/images/` with both `.jpg` and `.webp`, written without the extension) with `alt`. Order doesn't matter: the threshold shows the three newest and `/updates/` lists them all, newest first. Only add things that are already live. `npm test` fails on a bad date, an unknown category, a missing picture or a link that leads nowhere. To add a new kind of update, add it to `categories` (a label and a small symbol) and give it a colour in `public/css/site.css` next to `.wn-music`.

**Add a page:**
1. Write a function in `src/pages.mjs` that returns `{ path, title, description, body, sources }`. Build `body` from the helpers in `src/lib.mjs` (`pageHero`, `pic`, cards, `audioPlayer`, `video`…) so it matches the rest of the site.
2. Add it to the list in `allPages()` at the bottom of that file.
3. If it belongs in the menu, add `{ path, label }` to `nav` in `src/data/site.mjs`, either at the top level or inside the *Explore the Drift* group's `items` (an optional `note` shows a small line under it).

The sitemap, sharing tags and structured data come automatically. The check fails if the title or description repeats another page's.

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

## Events (what Google Tag Manager is told about)

`public/js/track.js` adds events to the dataLayer when visitors use the site. It sets no cookies and sends nothing itself; GTM decides what happens to each event and follows the visitor's privacy choice. Every page built through `layout()` or `bare()` loads it (and the Observatory gets it on its next `npm run sync-observatory`). `npm test` fails if a tagged page is missing it or loads it twice.

No personal information is collected: no email addresses (an email link reports only that it was used), no form input, and link addresses are cut before any `?query` or `#fragment`.

| Event | When | Parameters |
|---|---|---|
| `nd_music_link` | a link to Bandcamp, Spotify, Apple Music, YouTube, SoundCloud or DistroKid | `link_url`, `link_domain` |
| `nd_fx_hub` | a link to fx.noladrift.com | `link_url`, `link_domain` |
| `nd_daily_drift` | a link to daily.noladrift.com | `link_url`, `link_domain` |
| `nd_repo_link` | a link to GitHub (a repository or a github.io page) | `link_url`, `link_domain` |
| `nd_download` | a PDF, EPUB, ZIP, MP3 or WAV link (outside the audio player) | `link_url`, `file_name`, `file_extension` |
| `nd_outbound` | any other link to another site | `link_url`, `link_domain` |
| `nd_section_nav` | a link from one section of this site to another (e.g. Drift → Field Guide) | `link_url`, `section_from`, `section_to` |
| `nd_field_guide_nav` | a chapter link inside the Field Guide | `link_url`, `chapter` |
| `nd_observatory_nav` | a link from one Observatory page to another | `link_url`, `observatory_area` |
| `nd_contact_email` | the contact email link | (none beyond the common ones) |
| `nd_audio_play` | the first play of each track on a page | `track_title`, `album` |
| `nd_tarot_reading` | a Tarot Room reading is laid | `method` (`deal` or `choose`), `cards` |
| `nd_tarot_card_open` | a card in a reading is opened | `position`, `card` |

Every event also has `page_section` (the first part of the address, `threshold` for the front door), and the link events have `link_text` (the link's words, at most 100 characters) and `link_location` (`navigation`, `page` or `footer`).

**To send them to Google Analytics** (done once, in tagmanager.google.com, container GTM-NVW5WT8J):

1. Triggers → New → *Custom Event*, event name `^nd_` with **Use regex matching** ticked. Name it "Nola Drift events".
2. Variables → New → *Data Layer Variable* for each parameter you want in reports (`link_url`, `link_domain`, `link_text`, `link_location`, `page_section`, `section_to`, `file_name`, `track_title`, `card`…).
3. Tags → New → *Google Analytics: GA4 Event*, measurement ID as in the existing GA4 tag, event name `{{Event}}`, and add the parameters from step 2. Trigger: "Nola Drift events".
4. Preview, click a few links on noladrift.com and confirm the events in Tag Assistant, then Submit.

To track a new kind of link, add its address to `HOSTS` at the top of `track.js` and the event to this table. Other scripts can report a moment with `window.ndTrack('nd_something', { … })`.

## What the site stores in the browser

| What | Where | Why | How long |
|---|---|---|---|
| `nd_consent` cookie (`granted` or `denied`) | `.noladrift.com`, set by `consent.js` | remembers the privacy choice across noladrift.com, the Daily Drift and the hub | one year |
| Google Analytics cookies (`_ga…`) | set by the GA4 tag inside GTM | counts visits, only when analytics storage is granted | Google's defaults; removed when someone declines |

Nothing else: no localStorage, sessionStorage or IndexedDB, no accounts, no forms that send data anywhere. If a feature ever needs browser storage, add it to this table.

## Running the checks

Each repository needs Node 18 or newer and nothing else installed, except for the browser checks.

**noladrift.com**

```sh
npm test                 # JS syntax + build + check: links, assets, metadata, counts, sitemap,
                         #   accessibility basics, HTML structure, analytics tags
npm run check:js         # just the JavaScript syntax check
npm run check:browser    # every page in Chromium at 320/390/1440 px (after a build)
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
