# Architecture changelog

## 2026-12-14 · The rooms, the threads and the threshold

No words were changed: every new line on the site is either her own text, repeated and linked back to where it lives, or a short label. No address changed.

| Change | Files | Effect |
|---|---|---|
| One list of every room, with the threads between them. | new `src/data/rooms.mjs`; `src/lib.mjs` (`threadsBlock`, `roomGrid`, `layout()`) | Each room ends with "Where this leads": three or four related rooms and why. Release pages lead to the Altar, Demos, the Sound and the Low Way. |
| The threshold gains "now playing in the drift", Whispers from the Drift and The rooms of the house, below the two doors and What's new. The doors keep the first screen. | `src/pages.mjs` (`gateway`), new `src/whispers.mjs`, `site.css` | Music, her words and every room are one scroll from the entrance. |
| "Wander the house" on /drift/ now lists every room, Demos, the Daily Drift and the Decoder included. The Decoder joins the *Explore the Drift* menu. | `src/pages.mjs`, `src/data/site.mjs` | Overlooked rooms are easier to find. |
| Each room has its own quiet light, and the Tarot Room, Altar, Low Way and Archive have slow drifting motes (still for reduced motion, gone in print). | `site.css` ("Room atmospheres") | The rooms feel like places, without new images or scripts. |
| The Tarot Room: a card of the day and a reading journal kept in the visitor's own browser, with an optional reflection. | new `public/js/tarot-journal.js`; `src/pages.mjs` (`tarot`), `site.css` | |
| The six Low Way lines moved from `pages.mjs` into `src/data/drift.mjs` (`tenets`), unchanged, so the whispers can use them too. | | |
| The tarot-card check's test server now serves `.mjs` and `.woff2` correctly. | `scripts/tarot-card-check.mjs` | It had been reporting 5 false failures. |

**Verified:** `npm test`, `npm run check:browser` (78 pages × 3 widths), `npm run check:drift`, `npm run check:tarot-cards` all pass; no sideways scrolling at 320, 375, 390, 430, 768, 1024, 1280 or 1440 px on any room; GTM-NVW5WT8J once on each of 79 pages. The journal was tested in Chromium: keep, reload, a reflection containing HTML stays escaped, forget, clear.

## 2026-12-09 · Audit and first round of fixes

Full findings: `ARCHITECTURE_AUDIT.md`. No words, artwork, illustrations, animations or public addresses were changed.

### the-daily-drift-tool

| Change | Files | Effect |
|---|---|---|
| Canonical, sharing, sitemap and robots addresses no longer double the `/the-daily-drift-tool` folder. Only the origin of `SITE_URL` is used, and the path comes from `BASE_PATH`. | `src/build.mjs` | Search engines get real addresses. The sitemap's entries had all been 404s. |
| The built-site check now fails on canonical or sharing addresses that leave the site or double the folder, and on sitemap entries that don't resolve. | `scripts/check-site.mjs` | This kind of mistake can't be published again. |
| The archive's calendar and search form shrink to fit instead of overflowing at 320 px. | `site/css/drift.css` | No sideways scrolling on small phones. |

### NolaDrift.com

| Change | Files | Effect |
|---|---|---|
| Removed the retired 365-entry Daily Drift engine, its data and its tests. The forwarding pages for `/daily/`, `/omen/`, `/omen/archive/`, `/experiment/`, `/experiment/archive/` are kept. | deleted `public/js/daily.mjs`, `daily-render.mjs`, `daily-core.mjs`, `public/data/daily-omens.json`, `daily-experiments.json`, `scripts/validate-daily.mjs`, `test-daily.mjs`; edited `src/daily.mjs`, `src/data/stats.mjs`, `build.mjs`, `package.json`, `.github/workflows/deploy.yml`, `README.md` | One Daily Drift, one source of truth. About 350 KB of stale data is no longer published. Old links still arrive. |
| Added a browser check: every page at 320, 390 and 1440 px in Chromium, failing on JavaScript errors, sideways scrolling, h1 count, invisible focus and missing files, with outside services blocked. | new `scripts/browser-check.mjs`; `package.json` (`check:browser`) | Mobile layout and script errors are now testable on demand. |
| Added the four architecture documents. | `ARCHITECTURE_AUDIT.md`, `ARCHITECTURE_MAP.md`, `MAINTENANCE_GUIDE.md`, `CHANGELOG_ARCHITECTURE.md` | |

### unofficial-TE-FX-mic-hub

| Change | Files | Effect |
|---|---|---|
| The search description now gives the real figures (106 effects, 27 packs, thirteen collections) in place of "40 effects across four collections". | `index.html` | Search results stop under-selling the hub. |
| "download all twelve" and "see all thirteen" now use `data-stat-word`, so they follow `assistant/collections.js`. | `index.html` | The counts can't drift apart again. |
| Every page has its own canonical address on `fx.noladrift.com`. | all 23 top-level `.html` files | No duplicate-page confusion with the old noladrift.com forwarding addresses. |
| The counts test also checks the description, hand-typed collection words and canonical addresses. | `tests/stats.test.js` | |
| Unit tests run automatically on every push. | new `.github/workflows/tests.yml` | Breakage shows as a red ✗ on the commit. |
| The Signal Chain Designer's top bar and long Forge buttons fit 320 px screens. | `forge/chain.css` (and `chain.html` cache-bust to `?v=2`), `forge.html` | No sideways scrolling on small phones. |

### Verification performed

- **noladrift.com:** `npm test` passes (41 pages: every internal link and asset resolves; counts agree at 13 collections, 27 packs, 106 effects, 100 samples, 2 releases, 7 tracks). `npm run check:browser` passes: 15 pages × 3 widths, with no JavaScript errors, no overflow, one h1 each and visible focus.
- **Daily Drift:** `npm test` passes (validation, 25 date and rotation checks, build, site check), plus the date tests under Pacific/Kiritimati and Pacific/Pago_Pago. It was built with the exact inputs GitHub's workflow passes: the canonical is `https://sammibabe666.github.io/the-daily-drift-tool/`. With the old `build.mjs` and the same inputs, the new check reports 77 problems. In Chromium at 320, 390 and 1440 px across the home, archive, kept, about and a day page: no notices, no errors, no overflow and visible focus.
- **Hub:** all 7 unit-test files pass. The new counts test fails as expected when "twelve" is put back. All 23 pages pass in Chromium at 3 widths, with no JavaScript errors and no overflow after the fixes.
- **Live sites, before this deploy:** the Daily Drift's doubled canonical and the hub's "40 effects / four collections" and "twelve" were both confirmed on the live sites. Live checks after the deploy are recorded in the engineering report for this change.

## 2026-12-09 · The Daily Drift moves to daily.noladrift.com

- **DNS** (Squarespace, custom records): `CNAME daily → sammibabe666.github.io`, next to `fx` and `www`.
- **the-daily-drift-tool:** Settings → Pages → Custom domain `daily.noladrift.com`. The build writes a `CNAME` file and defaults to the new domain, and the workflow takes the address from the Pages settings. GitHub forwards every old `sammibabe666.github.io/the-daily-drift-tool/…` address to the same page on the new domain.
- **NolaDrift.com:** `dailyDrift.url` in `src/data/site.mjs` is now `https://daily.noladrift.com/`, and the menu reads it from there, so the menu, the moth on the threshold and the forwarding pages at `/daily/`, `/omen/` and `/experiment/` all point at the new domain.
- **Enforce HTTPS** is ticked in the Daily Drift's Pages settings. `http://daily.noladrift.com/` redirects to `https://` (checked 2026-12-09).
