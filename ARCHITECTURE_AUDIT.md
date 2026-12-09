# Architecture audit · December 2026

An audit of the whole Nola Drift web presence, which is three repositories that publish three sites:

| Site | Repository | What it is |
|---|---|---|
| **noladrift.com** | `NolaDrift.com` (this one) | The artist site: the threshold, the Drift, and the rooms (Artist, Low Way, Sound, Altar, Discography, Workshop, Tarot, Archive, Contact, Press kit). |
| **sammibabe666.github.io/the-daily-drift-tool/** | `the-daily-drift-tool` | The Daily Drift: 999 omens with reflections and 999 experiments, one of each a day. |
| **fx.noladrift.com** | `unofficial-TE-FX-mic-hub` | The machines: 13 EP-2350 FX collections and the tools (ND FX Maker, Forge 2.5, Signal Chain Designer, Sample Forge, Share Studio, Academy, Installation Assistant, Recovery Center, Vocal Character Library). |

The audit covered every file in all three repositories, the live sites, the build and publishing setup, and a real-browser test of every page at 320 px, 390 px and 1440 px wide.

## Summary

The foundations are better than most artist sites. noladrift.com and the Daily Drift are both built by small, dependency-free Node scripts from structured data. Neither uses a framework or loads third-party scripts. Both have their own checkers and date tests, and both rebuild nightly. Nothing needed a rewrite.

Two problems were serious:

- **The Daily Drift told search engines to index addresses that don't exist.** All of its canonical links, sharing links and sitemap entries pointed to a doubled path.
- **There were two Daily Drift systems.** The old 365-entry version still shipped inside noladrift.com next to the real 999-entry one.

Both are fixed. The rest of the findings were smaller: count wording on the hub, missing canonical addresses on the hub, a few narrow-phone layout overflows, and hub tests that only ever ran by hand.

---

## Findings

Severity follows the brief: **Critical** (broken, data-loss, deployment or serious accessibility), **High** (structure, reliability, mobile, maintainability), **Medium** (SEO polish, standardisation, documentation).

### Critical

| # | Finding | Where | Status |
|---|---|---|---|
| C1 | **Doubled path in every canonical, sharing and sitemap address.** GitHub's `configure-pages` step passes `base_url`, which already includes `/the-daily-drift-tool`, as `SITE_URL`, and the build then appended `BASE_PATH` again. Every `<link rel="canonical">`, `og:url`, `og:image`, the sitemap (all entries 404) and the robots.txt sitemap line pointed at `/the-daily-drift-tool/the-daily-drift-tool/…`. Search engines were being told the real pages are duplicates of pages that don't exist. Confirmed on the live site. | `the-daily-drift-tool/src/build.mjs` | **Fixed.** Only the origin of `SITE_URL` is used now, and the path always comes from `BASE_PATH`. `check-site.mjs` now fails the build if a canonical or sharing address leaves the site or doubles the folder, or if any sitemap entry doesn't resolve. Against the old code the new check reports 77 problems. |
| C2 | **Two Daily Drift engines.** noladrift.com still shipped the retired 365-entry Daily Drift: `public/js/daily*.mjs`, `public/data/daily-omens.json` and `daily-experiments.json` (about 350 KB, publicly reachable at `/data/…`), plus its validator and tests in the deploy workflow. Its old pages already forwarded to the new site, so visitors never saw it. But the README still described it as live, the build still loaded it, and its content differs from the real 999-entry collection. Anyone editing "the Daily Drift" in this repo would have edited the wrong one. | `NolaDrift.com` | **Fixed.** Removed. The five old addresses (`/daily/`, `/omen/`, `/omen/archive/`, `/experiment/`, `/experiment/archive/`) still forward to the Daily Drift. The README now points to the real repository. |
| C3 | **FX collection counts disagree on the hub** (one of the two known issues). The hub's search description said "40 effects across four collections", left over from its first version. The collections section said "download all twelve" while the button said 13, and the menu's "see all thirteen" was typed in by hand. The hub's own counter (`hub/stats.js`) was right, but these words weren't wired to it. noladrift.com was consistent (13 / 27 / 106 / 100), because its checker already enforces it. | `unofficial-TE-FX-mic-hub/index.html` | **Fixed.** The description now states 106 effects, 27 packs and thirteen collections. Both loose number words use `data-stat-word`, so they update themselves. `tests/stats.test.js` now fails on a wrong description or any hand-typed collection count. |
| C4 | **The Daily Drift's JavaScript notice** (the other known issue). Text readers and crawlers see "Turn on JavaScript to keep pages, write notes, search, and use the calendar". The notice sits in a `<noscript>`, so it only appears with JavaScript off. In Chromium with JavaScript on there is no notice and no console error, at any of the three widths. The half-finished line "new pages surface at midnight, Eastern time · in" is the same: the countdown fills in with JavaScript. | `the-daily-drift-tool` | **Works as intended.** No change. It still needs checking on the live site after this deploy (see "What still needs live verification"). |

### High

| # | Finding | Where | Status |
|---|---|---|---|
| H1 | **The Observatory does not exist in any repository.** The brief describes it as an ongoing system, but no page, data file, script or branch in the three repositories mentions it. The live site has none either. Its only appearance is an omen titled "The Observatory Dome Opening". | all | **Not built; nothing invented.** It needs a decision from you: is it an unbuilt idea, or does it live somewhere else? See "What should be addressed next". |
| H2 | **The hub's tests never run automatically.** The hub has 7 unit-test files and 5 browser end-to-end files, but no workflow, because GitHub Pages publishes it straight from `main`. A broken count or pack format could go live without anyone noticing. | `unofficial-TE-FX-mic-hub` | **Fixed.** `.github/workflows/tests.yml` runs every unit test on each push. It can't block publishing (Pages publishes from the branch), but a red ✗ shows on the commit. |
| H3 | **Sideways scrolling on narrow phones.** At 320 px: the Daily Drift archive (calendar and search form, 7 px), the Signal Chain Designer (the coffee button text, 35 px) and the Forge (a long button label, 39 px). | Daily Drift, hub | **Fixed** with small CSS changes. Rechecked at 320, 390 and 1440 px. |
| H4 | **No repeatable browser check for noladrift.com.** The build checker reads HTML, but nothing loaded the pages in a browser. | `NolaDrift.com` | **Fixed.** `npm run check:browser` loads every page at three widths. It fails on JavaScript errors, sideways scrolling, a page without exactly one h1, invisible focus on the first Tab stop, or a missing file. It also blocks outside requests, proving pages survive when Bandcamp or other services are down. |
| H5 | **The hub is 23 large hand-edited HTML files** (up to 214 KB each) with their CSS inline and the header repeated in each one. The sub-pages' menus differ from page to page. Adding a collection means editing many files, and nothing but the counts test checks that they agree. `assistant/collections.js` is a good single list of collections; the pages just don't use it for their menus. | `unofficial-TE-FX-mic-hub` | **Documented, not changed.** Giving the hub a build step is the biggest remaining structural job. It is too big to do safely in one pass without hardware testing of the tools. See "Technical debt". |

### Medium

| # | Finding | Where | Status |
|---|---|---|---|
| M1 | No canonical address on any of the 23 hub pages, while old `noladrift.com/forge.html`-style addresses still forward there. | hub | **Fixed.** Each page names its own `https://fx.noladrift.com/…` address, and a test enforces it. |
| M2 | The hub loads **Google Tag Manager on all 23 pages and GoatCounter on 17**. The rest of your web presence uses no trackers. GTM is the source of the "raw Google Tag Manager URL" seen in text readers (it comes from its `<noscript>` iframe). | hub | **Left in place.** It looks deliberate, and removing analytics is your call. If you don't use GTM, deleting it removes the one third-party script on the hub and would be a privacy and speed gain. |
| M3 | The hub's Collections menu lists 14 entries under "see all thirteen", because the Vocal Character Library sits in it. It is labelled differently and isn't counted as a collection, so this is intentional, but it reads as a miscount. | hub | **Left as is.** It's an information-architecture choice; see "next". |
| M4 | The Daily Drift's robots.txt is inside a sub-folder, where search engines never read it. This is harmless; its sitemap is still found from the page links. | Daily Drift | Noted. |
| M5 | The Daily Drift lives on a github.io address, while the hub has moved to `fx.noladrift.com`. Visitors leave your domain for it. | Daily Drift | Noted as a next step (`daily.noladrift.com`, same setup as the hub). |
| M6 | `public/video/hollow-saint-demo.mp4` is 17 MB. It is only fetched when played (`preload="none"`), so it doesn't slow pages down; it only makes the repository heavier. | noladrift.com | Noted. |

### Checked and found sound

- **noladrift.com:** every page has its own title, description, canonical, Open Graph and X tags and structured data, and the checker enforces it. There are no third-party scripts (just the Bandcamp player iframe). Images have WebP versions with JPEG or PNG fallbacks, width and height set, and the right `fetchpriority` and lazy loading. Video and audio use `preload="none"`. The site honours reduced-motion preferences, has a skip link and visible focus outlines. Tarot reading text is escaped before display, and there is no user input anywhere. All counts come from `src/data/stats.mjs`, sitemap dates come from git history, the build is atomic (a failed check means nothing publishes) and it rebuilds nightly. All 15 pages pass in Chromium at 320, 390 and 1440 px.
- **Daily Drift:** rotation is `day n → entry n mod 999` from a fixed start date, counted in Eastern time. It is deterministic and identical for every visitor. It never repeats before all 999 have shown. It survives daylight-saving changes, leap years and late nightly builds (the page catches up in the browser), and future days are sealed. 25 automated checks cover this in three time zones. The content validator enforces exactly 999 entries of each type, unique titles and links, required fields and the safety rules for experiments. Kept pages and notes stay in the visitor's own browser. Pages read fully with JavaScript off.
- **Hub:** all 7 unit-test files pass. Every page passes in Chromium at three widths, after the fixes above.

---

## Technical debt

1. **The hub has no build step** (H5). Its 23 pages each carry their own copy of the header, menu and CSS. The fix that matches the other two sites is a small Node build, like this repository's, that writes the shared header, menu and footer from `assistant/collections.js` into each page. Do it one page at a time and run the browser end-to-end tests after each, because the tools write to real hardware.
2. **The hub repository is 85 MB**, most of it audio previews in `media/` and the collection folders. That's fine for GitHub Pages, but it slows down cloning.
3. **The Daily Drift and noladrift.com share fonts and colour tokens by copying.** Each site keeps its own copy of Grenze Gotisch, IM Fell and the colours, so they can drift apart. They are separate sites, so copying is acceptable, but changes to the look need making in both places.

## What should be addressed next

1. **Decide what the Observatory is** (H1). If it's a new, growing collection of entries, it fits the Daily Drift's pattern best: entries in markdown files, one page per entry, a paged archive, and its own validator. It would need its own collection settings, not a 999-day rotation. It should never mention future music projects or unpublished work (that rule is in the brief and belongs in its validator).
2. **Move the Daily Drift to `daily.noladrift.com`** (M5), the same way the hub moved to `fx.noladrift.com`: a CNAME record at Squarespace, a CNAME file in the repo, then update `dailyDrift.url` in `src/data/site.mjs`.
3. **Decide about Google Tag Manager on the hub** (M2).
4. **Give the hub a build step** (technical debt 1).
