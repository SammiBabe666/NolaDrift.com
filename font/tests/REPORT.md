# Drift Glyphs v1.0.0 — test report (2026-12-13)

Run with `npm run font:test`, plus `npm run check:drift` and the site's `npm test` / `npm run check:browser`.

| Test | Result |
|---|---|
| OpenType validation (OTS, the sanitiser Chrome and Firefox use) | OTF, TTF, WOFF, WOFF2 all pass |
| Mapping coverage, every format | All 49 characters at their code points; A–Z = a–z; 0–9; `. , ? ! ' - : ; "`; curly quotes and ‐ alias; space and no-break space; 20 alternates at U+E100… and via `ss01`/`salt` |
| Nothing misleading | 27 common unsupported characters (é & @ # € …) are not mapped and fall back to the app's font |
| Glyph integrity | No empty glyphs; every outline inside its own advance width (no accidental overlaps); contour direction correct for CFF and TrueType; win/typo metrics cover every glyph (no clipping); embedding unrestricted (fsType 0) |
| ZIP | Opens, no corrupt members; holds all four formats, README, LICENSE, character map (MD + CSV), both PDFs; font files identical to the export |
| Real typing (Chromium; OTF, TTF, WOFF2) | 71 key presses each (every letter in both cases, digits, punctuation) arrive intact; all 140 glyphs (keys + private-use + alternates) drawn at exactly the width the font specifies, which proves no fallback or missing-glyph box; long sentences, repeats, spaces, line breaks; sizes 9–160 px (photos: `font/specimens/typing-*.png`) |
| PDFs | Installation guide and alphabet reference printed with the font itself; font load verified before printing |
| Alphabet engine (600 checks) | Every character both ways, both cases, alone and repeated; alternates; sentences, spacing, line breaks; unsupported characters reported and left as written; every inscription decodes to its message; no English on pages or in the public registry |
| Website | 78 pages × 3 widths: no JavaScript errors, no sideways scrolling; Decoder, laboratory PNG/SVG downloads, hidden-message archive, font studio and inscription links tested in Chromium, desktop and phone sizes; events fire once each |
| Low Way book | PDF rebuilt (77 pages, Part XVI with chart as vector glyphs); EPUB rebuilt and valid under EPUBCheck |

**Not testable here, check on real devices:** installing through Font Book (macOS) and Windows Settings, Word, Pages, Photoshop/Illustrator/Affinity, Procreate; iPhone Safari (no WebKit engine in this environment; the page uses only standard features Safari supports); GTM Preview / GA4 DebugView (needs the GTM account: events were verified arriving in the dataLayer).
