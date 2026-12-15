# Compliance note: self-audit, 14 December 2026

This repository was part of a self-audit of every Nola Drift repository on GitHub for intellectual property, licensing, trademark and security issues. The full report is [NOLA_DRIFT_GITHUB_COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/NolaDrift.com/blob/main/NOLA_DRIFT_GITHUB_COMPLIANCE_AUDIT.md).

## What was checked

- Source code, docs and assets compared against what Teenage Engineering publishes (code, manuals, artwork, logos, product photos, firmware).
- Licence files, copyright notices and attribution for everything that came from someone else.
- Fonts, images, audio and samples: where each came from and whether it may be shared.
- Trademark use: product names only to say what something works with; no implied endorsement.
- Credentials: the working tree and the full Git history were scanned for keys and tokens.

## Findings

| Class | Finding |
| --- | --- |
| MEDIUM → RESOLVED | The EP-2350 altar photo and the FX mic cutout (public/images) had no recorded source. |
| CLEAR | Fonts: Grenze Gotisch and IM Fell under the SIL Open Font License, licence files in public/fonts. Drift Glyphs is Nola Drift's own font. |
| CLEAR | Tarot card art is Pamela Colman Smith's 1909 Rider-Waite-Smith deck (public domain); interpretations are new text based on Waite's 1910 book (public domain). |
| CLEAR | The README credits photographs and artwork to Nola Drift and carries an independent-project notice. |
| LOW | No LICENSE file: the site's content is all rights reserved by default, which suits a personal artist site. Owner decision if anything should be reusable. |

Classes: CRITICAL, HIGH, MEDIUM, LOW, CLEAR (no issue found), INFO. "→ RESOLVED" means it was fixed in this audit.

## Changes made in this audit

- Replaced public/images/altar/ep-2350.(jpg|webp) and public/images/fx-mic.(png|webp) with Nola Drift's own photos (location and device data removed). Site build and link checks pass.
- Added the master report NOLA_DRIFT_GITHUB_COMPLIANCE_AUDIT.md.
- Backup of the previous state: branch backup/pre-compliance-audit-2026-12-14.
- Added this note (COMPLIANCE_AUDIT.md) and a pointer to it in the README.

## Still open

- Nothing in scope.

## Limits

This is a self-audit, not legal advice. It confirms only what was checked above. Anything marked for review should go to someone qualified if it matters commercially. Hardware behaviour was not tested.

*Independent community-developed project. Not affiliated with, endorsed by, sponsored by, or officially connected to Teenage Engineering AB. Teenage Engineering and its product names are trademarks of their respective owners. Product names are referenced solely to identify compatibility and intended use.*
