# Nola Drift GitHub compliance audit

**Date:** 14 December 2026  
**Scope:** every public repository at [github.com/SammiBabe666](https://github.com/SammiBabe666?tab=repositories): 34 repositories, 33 audited.

## Summary

- **One confirmed problem, now fixed:** the Medieval FX Collection shared eight of Teenage Engineering's EP-1320 Medieval factory sounds. They were removed from the repository, its downloads and the FX-MIC hub. People now build those samples from their own EP-1320 with a browser-based sample builder, or use an effects-only version.
- **Two product photos of unconfirmed origin were replaced** with Nola Drift's own photos (on NolaDrift.com and the hub), with location and device data removed.
- **No Teenage Engineering firmware, code, documentation text, logos, fonts or product artwork** was found anywhere else. Device config files use publicly documented formats (interoperability).
- **Copied open-source code is properly handled:** OP-1 ports of Hundekraft's and others' GPL-3.0 work keep the original notices, record modifications and ship source with every built plugin.
- **No credentials** were found in any working tree or in the full Git history.
- **Open items are owner decisions** (missing licences on two packs and one OP-XY machine) plus one item for review (derived data in Project_1320_perc). See the end of this report.

Every audited repository now has its own `COMPLIANCE_AUDIT.md` with its findings, changes and open items, and a pointer to it in its README.

## Method

- Source code, docs and assets compared against what Teenage Engineering publishes (code, manuals, artwork, logos, product photos, firmware).
- Licence files, copyright notices and attribution for everything that came from someone else.
- Fonts, images, audio and samples: where each came from and whether it may be shared.
- Trademark use: product names only to say what something works with; no implied endorsement.
- Credentials: the working tree and the full Git history were scanned for keys and tokens.
- Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- Findings are classed CRITICAL, HIGH, MEDIUM, LOW, CLEAR (nothing found) and INFO. Confirmed issues are kept apart from possible risks: "→ RESOLVED" marks what was fixed, MEDIUM marks things worth a human decision or review.

## Repository inventory

| Group | Repository | Current class |
| --- | --- | --- |
| EP-2350 FX-MIC collections | [WitchHouseFXforep2350](https://github.com/SammiBabe666/WitchHouseFXforep2350) | MEDIUM |
| EP-2350 FX-MIC collections | [ep-2350-fx-pack-by-Nola-Drift](https://github.com/SammiBabe666/ep-2350-fx-pack-by-Nola-Drift) | MEDIUM |
| EP-2350 FX-MIC collections | [Ep2350-Medieval-FX-packs-](https://github.com/SammiBabe666/Ep2350-Medieval-FX-packs-) | LOW (issues resolved in this audit) |
| EP-2350 FX-MIC collections | [ep2350-lofi-FX-set-by-Nola-Drift](https://github.com/SammiBabe666/ep2350-lofi-FX-set-by-Nola-Drift) | CLEAR |
| EP-2350 FX-MIC collections | [PROJECT-EP-2350-INDUSTRIAL-NIGHTMARE](https://github.com/SammiBabe666/PROJECT-EP-2350-INDUSTRIAL-NIGHTMARE) | CLEAR |
| EP-2350 FX-MIC collections | [PROJECT-EP-2350-DREAM-EATER](https://github.com/SammiBabe666/PROJECT-EP-2350-DREAM-EATER) | CLEAR |
| EP-2350 FX-MIC collections | [EP2350-HOUSE-MUSIC-FX-COLLECTION](https://github.com/SammiBabe666/EP2350-HOUSE-MUSIC-FX-COLLECTION) | CLEAR |
| EP-2350 FX-MIC collections | [EP2350-DJ-booth-FX-pack](https://github.com/SammiBabe666/EP2350-DJ-booth-FX-pack) | CLEAR |
| EP-2350 FX-MIC collections | [PROJECT-EP-2350-HIP-HOP-BEAT-CULTURE](https://github.com/SammiBabe666/PROJECT-EP-2350-HIP-HOP-BEAT-CULTURE) | CLEAR |
| EP-2350 FX-MIC collections | [ep2350-techno-pack-](https://github.com/SammiBabe666/ep2350-techno-pack-) | CLEAR |
| EP-2350 FX-MIC collections | [Drum-Bass-Jungle-for-Ep2350](https://github.com/SammiBabe666/Drum-Bass-Jungle-for-Ep2350) | LOW |
| Websites and writing | [unofficial-TE-FX-mic-hub](https://github.com/SammiBabe666/unofficial-TE-FX-mic-hub) | LOW (issues resolved in this audit) |
| Websites and writing | [NolaDrift.com](https://github.com/SammiBabe666/NolaDrift.com) | LOW (issues resolved in this audit) |
| Websites and writing | [the-daily-drift-tool](https://github.com/SammiBabe666/the-daily-drift-tool) | LOW |
| Websites and writing | [Nola-Drift-Observatory-](https://github.com/SammiBabe666/Nola-Drift-Observatory-) | CLEAR |
| Websites and writing | [Nola-Drift-field-guide-repo-master-manuscript](https://github.com/SammiBabe666/Nola-Drift-field-guide-repo-master-manuscript) | CLEAR |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [-Sister-Opus-OP-1-Port](https://github.com/SammiBabe666/-Sister-Opus-OP-1-Port) | CLEAR |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [Op-1-accordion](https://github.com/SammiBabe666/Op-1-accordion) | CLEAR |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [Project_Bloodmoon](https://github.com/SammiBabe666/Project_Bloodmoon) | LOW |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [Project_Erdtree](https://github.com/SammiBabe666/Project_Erdtree) | LOW |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [Project_Hollow_Saint](https://github.com/SammiBabe666/Project_Hollow_Saint) | CLEAR |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [Rooms-inspo-from-Death-by-Audio-op-1-opus2](https://github.com/SammiBabe666/Rooms-inspo-from-Death-by-Audio-op-1-opus2) | LOW |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [Studder-and-Reverb-port-to-Opus](https://github.com/SammiBabe666/Studder-and-Reverb-port-to-Opus) | LOW |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [The-Bronze-Choir](https://github.com/SammiBabe666/The-Bronze-Choir) | CLEAR |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [OP-1_Plugin_videomaker](https://github.com/SammiBabe666/OP-1_Plugin_videomaker) | CLEAR |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [op1-tarot-reader-for-HK](https://github.com/SammiBabe666/op1-tarot-reader-for-HK) | CLEAR |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [Project_1320_perc](https://github.com/SammiBabe666/Project_1320_perc) | MEDIUM |
| OP-1 plugins and tools (kennel / Hundekraft, Opus 2) | [PROJECT-DRIFTMAKER](https://github.com/SammiBabe666/PROJECT-DRIFTMAKER) | LOW |
| OP-XY machines (Open-XY SDK) | [Daath-OP-XY-WitchHouse-engine](https://github.com/SammiBabe666/Daath-OP-XY-WitchHouse-engine) | CLEAR |
| OP-XY machines (Open-XY SDK) | [Diabolus-Portative](https://github.com/SammiBabe666/Diabolus-Portative) | CLEAR |
| OP-XY machines (Open-XY SDK) | [MedievalWind-for-open-XY-](https://github.com/SammiBabe666/MedievalWind-for-open-XY-) | CLEAR |
| OP-XY machines (Open-XY SDK) | [Fujara-Flute-for-XY](https://github.com/SammiBabe666/Fujara-Flute-for-XY) | CLEAR |
| OP-XY machines (Open-XY SDK) | [open-xy-hurdygurdy-fork](https://github.com/SammiBabe666/open-xy-hurdygurdy-fork) | MEDIUM |
| Ring Ritual | [nola-drift-ring-ritual](https://github.com/SammiBabe666/nola-drift-ring-ritual) | **EXCLUDED — PREVIOUSLY AUDITED** (see its COMPLIANCE.md) |

## Findings and changes by repository

### EP-2350 FX-MIC collections

#### [WitchHouseFXforep2350](https://github.com/SammiBabe666/WitchHouseFXforep2350)

- **CLEAR:** Samples: the breaths and whispers are Nola Drift's own voice; everything else is synthesized from scratch. No sample-library or Teenage Engineering sounds.
- **CLEAR:** EP-2350 config.json files use the parameters in Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **MEDIUM:** No licence is stated anywhere, which by default means all rights reserved: other people have no written permission to use the packs. The other original collections use CC BY 4.0.
- **Open:** Owner decision: choose a licence (CC BY 4.0 would match the other collections) and add a LICENSE file.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/WitchHouseFXforep2350/blob/main/COMPLIANCE_AUDIT.md)

#### [ep-2350-fx-pack-by-Nola-Drift](https://github.com/SammiBabe666/ep-2350-fx-pack-by-Nola-Drift)

- **CLEAR:** All 16 samples are synthesized from scratch with tools/make_samples.py. No sample libraries or other people's recordings.
- **CLEAR:** EP-2350 config.json files use the parameters in Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **MEDIUM:** No licence is stated anywhere, which by default means all rights reserved. The other original collections use CC BY 4.0.
- **Open:** Owner decision: choose a licence (CC BY 4.0 would match the other collections) and add a LICENSE file.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/ep-2350-fx-pack-by-Nola-Drift/blob/main/COMPLIANCE_AUDIT.md)

#### [Ep2350-Medieval-FX-packs-](https://github.com/SammiBabe666/Ep2350-Medieval-FX-packs-)

- **HIGH → RESOLVED:** The eight sample files (1.wav–4.wav in both packs) were Teenage Engineering's EP-1320 Medieval factory sounds, shared publicly with a credit. A credit does not give permission to redistribute.
- **CLEAR:** The eight effect presets, the guide and the tools are original work. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **LOW:** The old sample files remain in this repository's earlier Git history. Published history was deliberately not rewritten.
- **Changed:** Removed all eight EP-1320 sounds from the packs and from every download zip. Added a sample builder to the guide page (sample-builder.js): people choose their own EP-1320 exports and get the pack back as a zip. It runs in the browser and uploads nothing. Rewrote tools/make_samples.py to build the same files from a folder of the user's own exports; both read one recipe, tools/sample_recipes.json. Added effects-only/config.json to each pack, for people without an EP-1320 (tools/make_effects_only.py). tools/validate.py: unbuilt samples are a warning, not an error; reads effects-only configs; REVERB spring-mix and highpass-cutoff are accepted, matching the hub's validator. Added .gitignore so built samples can't be committed, a LICENSE (CC BY 4.0 presets and docs, MIT tools, EP-1320 sounds expressly not covered) and IP_AND_COMPATIBILITY.md. README, pack READMEs and the guide page: bring-your-own instructions and the independent-project disclaimer. Backup of the previous state: branch backup/pre-compliance-audit-2026-12-14.
- **Open:** Tested with stand-in audio: the browser and Python builders produce files of identical length, peak level and format, and the built packs validate. Not yet tried with real EP-1320 exports or on the mic. Optional: rewriting Git history to purge the old sample files. Not done, because published history should not be rewritten without a separate decision.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Ep2350-Medieval-FX-packs-/blob/main/COMPLIANCE_AUDIT.md)

#### [ep2350-lofi-FX-set-by-Nola-Drift](https://github.com/SammiBabe666/ep2350-lofi-FX-set-by-Nola-Drift)

- **CLEAR:** All eight samples are synthesized from scratch by tools/generate_samples.py.
- **CLEAR:** EP-2350 config.json files use the parameters in Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **CLEAR:** Licence stated (CC BY 4.0 for sounds, presets and docs; MIT for scripts where present).
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/ep2350-lofi-FX-set-by-Nola-Drift/blob/main/COMPLIANCE_AUDIT.md)

#### [PROJECT-EP-2350-INDUSTRIAL-NIGHTMARE](https://github.com/SammiBabe666/PROJECT-EP-2350-INDUSTRIAL-NIGHTMARE)

- **CLEAR:** All eight samples are synthesized from scratch by tools/make_samples.py and approved by Nola Drift.
- **CLEAR:** EP-2350 config.json files use the parameters in Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **CLEAR:** Licence stated (CC BY 4.0 for sounds, presets and docs; MIT for scripts where present).
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/PROJECT-EP-2350-INDUSTRIAL-NIGHTMARE/blob/main/COMPLIANCE_AUDIT.md)

#### [PROJECT-EP-2350-DREAM-EATER](https://github.com/SammiBabe666/PROJECT-EP-2350-DREAM-EATER)

- **CLEAR:** All eight samples are synthesized from scratch by tools/generate_samples.py (fixed seed).
- **CLEAR:** EP-2350 config.json files use the parameters in Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **CLEAR:** Licence stated (CC BY 4.0 for sounds, presets and docs; MIT for scripts where present).
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/PROJECT-EP-2350-DREAM-EATER/blob/main/COMPLIANCE_AUDIT.md)

#### [EP2350-HOUSE-MUSIC-FX-COLLECTION](https://github.com/SammiBabe666/EP2350-HOUSE-MUSIC-FX-COLLECTION)

- **CLEAR:** All eight samples are synthesized from scratch (fixed seed). No Teenage Engineering factory sounds.
- **CLEAR:** EP-2350 config.json files use the parameters in Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **CLEAR:** Licence stated (CC BY 4.0 for sounds, presets and docs; MIT for scripts where present).
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/EP2350-HOUSE-MUSIC-FX-COLLECTION/blob/main/COMPLIANCE_AUDIT.md)

#### [EP2350-DJ-booth-FX-pack](https://github.com/SammiBabe666/EP2350-DJ-booth-FX-pack)

- **CLEAR:** All eight samples are synthesized from scratch, including the vocal-like sounds. No recordings, factory sounds or commercial music.
- **CLEAR:** EP-2350 config.json files use the parameters in Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **CLEAR:** Licence stated (CC BY 4.0 for sounds, presets and docs; MIT for scripts where present).
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/EP2350-DJ-booth-FX-pack/blob/main/COMPLIANCE_AUDIT.md)

#### [PROJECT-EP-2350-HIP-HOP-BEAT-CULTURE](https://github.com/SammiBabe666/PROJECT-EP-2350-HIP-HOP-BEAT-CULTURE)

- **CLEAR:** All samples are synthesized from scratch.
- **CLEAR:** EP-2350 config.json files use the parameters in Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **CLEAR:** Licence stated (CC BY 4.0 for sounds, presets and docs; MIT for scripts where present).
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/PROJECT-EP-2350-HIP-HOP-BEAT-CULTURE/blob/main/COMPLIANCE_AUDIT.md)

#### [ep2350-techno-pack-](https://github.com/SammiBabe666/ep2350-techno-pack-)

- **CLEAR:** Samples are synthesized from scratch, except Neon Euphoria's candy chop, which is Nola Drift's own vocal recording.
- **CLEAR:** EP-2350 config.json files use the parameters in Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **CLEAR:** Licence stated (CC BY 4.0 for sounds, presets and docs; MIT for scripts where present).
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/ep2350-techno-pack-/blob/main/COMPLIANCE_AUDIT.md)

#### [Drum-Bass-Jungle-for-Ep2350](https://github.com/SammiBabe666/Drum-Bass-Jungle-for-Ep2350)

- **CLEAR:** All sounds are synthesized from scratch in code. No record samples or recorded voices.
- **CLEAR:** EP-2350 config.json files use the parameters in Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **LOW:** The README states CC BY 4.0, but there was no LICENSE file.
- **Changed:** Added LICENSE stating the CC BY 4.0 terms the README already gave.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Drum-Bass-Jungle-for-Ep2350/blob/main/COMPLIANCE_AUDIT.md)

### Websites and writing

#### [unofficial-TE-FX-mic-hub](https://github.com/SammiBabe666/unofficial-TE-FX-mic-hub)

- **HIGH → RESOLVED:** ND FX Maker's sound library, the Medieval page and the home page played and served the eight EP-1320 factory sounds from the Medieval collection.
- **MEDIUM → RESOLVED:** The home-page mic photo (media/fx_mic_photo.webp) had no recorded source.
- **CLEAR:** Every other collection's sounds are synthesized or Nola Drift's own recordings (see each collection's repository). The Vocal Character Library's sounds are generated in code.
- **LOW:** The Lands Between and Bloodborne: The Old Blood are fan collections named after video games. They ship no game audio or art (voice only, no samples) and state they are not endorsed by the game publishers. Keep it that way.
- **CLEAR:** Fonts in the-low-way/fonts (Grenze Gotisch, IM Fell) are SIL Open Font License, with their licence files included.
- **CLEAR:** EP-2350 configs, validators and the installation assistant follow Teenage Engineering's public EP-2350 guide. Config files and other files written in a format a Teenage Engineering device reads were treated as interoperability: using a documented or publicly known file format is not copying.
- **INFO:** ring-ritual/ is the Ring Ritual browser edition. It was audited separately (see COMPLIANCE-RING-RITUAL.md) and was not touched in this audit.
- **Changed:** Removed the eight EP-1320 sounds from ND FX Maker's library (also used by the Forge, Workshop and Share Studio). Old share links that named them still load, without them. Medieval page and home card: no players or downloads of those sounds; they link the bring-your-own sample builder. Installation assistant: collections can be marked bring-your-own (byo). For Medieval it links the builder and does not fetch a sample-less zip for USB direct install. Replaced media/fx_mic_photo.webp with a cutout of Nola Drift's own photo (location and device data removed). Backup of the previous state: branch backup/pre-compliance-audit-2026-12-14.
- **Open:** The repository has no top-level LICENSE. Each collection carries its own licence, but the hub's own pages and tools have none stated. Owner decision.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/unofficial-TE-FX-mic-hub/blob/main/COMPLIANCE_AUDIT.md)

#### [NolaDrift.com](https://github.com/SammiBabe666/NolaDrift.com)

- **MEDIUM → RESOLVED:** The EP-2350 altar photo and the FX mic cutout (public/images) had no recorded source.
- **CLEAR:** Fonts: Grenze Gotisch and IM Fell under the SIL Open Font License, licence files in public/fonts. Drift Glyphs is Nola Drift's own font.
- **CLEAR:** Tarot card art is Pamela Colman Smith's 1909 Rider-Waite-Smith deck (public domain); interpretations are new text based on Waite's 1910 book (public domain).
- **CLEAR:** The README credits photographs and artwork to Nola Drift and carries an independent-project notice.
- **LOW:** No LICENSE file: the site's content is all rights reserved by default, which suits a personal artist site. Owner decision if anything should be reusable.
- **Changed:** Replaced public/images/altar/ep-2350.(jpg|webp) and public/images/fx-mic.(png|webp) with Nola Drift's own photos (location and device data removed). Site build and link checks pass. Added the master report NOLA_DRIFT_GITHUB_COMPLIANCE_AUDIT.md. Backup of the previous state: branch backup/pre-compliance-audit-2026-12-14.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/NolaDrift.com/blob/main/COMPLIANCE_AUDIT.md)

#### [the-daily-drift-tool](https://github.com/SammiBabe666/the-daily-drift-tool)

- **CLEAR:** Fonts are SIL Open Font License with their licence files. No Teenage Engineering material.
- **CLEAR:** Tarot content shares the public-domain Rider-Waite-Smith deck and original interpretations used on NolaDrift.com.
- **LOW:** No LICENSE file: all rights reserved by default. Owner decision.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/the-daily-drift-tool/blob/main/COMPLIANCE_AUDIT.md)

#### [Nola-Drift-Observatory-](https://github.com/SammiBabe666/Nola-Drift-Observatory-)

- **CLEAR:** Original data and code; the README states © Nola Drift, all rights reserved. No Teenage Engineering material, third-party code or assets found.
- **INFO:** package.json lists development tooling only; nothing third-party is shipped in the repository.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Nola-Drift-Observatory-/blob/main/COMPLIANCE_AUDIT.md)

#### [Nola-Drift-field-guide-repo-master-manuscript](https://github.com/SammiBabe666/Nola-Drift-field-guide-repo-master-manuscript)

- **CLEAR:** Original manuscript, © Nola Drift, all rights reserved (LICENSE).
- **CLEAR:** Fonts Grenze Gotisch and IM Fell under the SIL Open Font License, licence files in assets/typography.
- **CLEAR:** No Teenage Engineering material, product photos or copied documentation found.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Nola-Drift-field-guide-repo-master-manuscript/blob/main/COMPLIANCE_AUDIT.md)

### OP-1 plugins and tools (kennel / Hundekraft, Opus 2)

#### [-Sister-Opus-OP-1-Port](https://github.com/SammiBabe666/-Sister-Opus-OP-1-Port)

- **CLEAR:** An Opus 2 port of Hundekraft's SISTER (GPL-3.0-or-later). The original is kept unchanged in upstream/ with its LICENSE and NOTICE; the port's NOTICE names Hundekraft, pcppcp (op1r-src) and LizardMan's Opus kit.
- **CLEAR:** Contains no Teenage Engineering firmware, firmware image, keys, fonts or artwork. Builds against the GPL-3.0 kennel / Opus plugin interfaces, which carry the GPL section 7 permission to combine with the OP-1 firmware.
- **CLEAR:** Built plugin files in the repository are accompanied by their complete source, as the GPL requires.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/-Sister-Opus-OP-1-Port/blob/main/COMPLIANCE_AUDIT.md)

#### [Op-1-accordion](https://github.com/SammiBabe666/Op-1-accordion)

- **CLEAR:** BELLOWS: an original sample-free accordion engine, GPL-3.0-or-later with the OP-1 firmware permission. Adapted parts are credited in CREDITS.md.
- **CLEAR:** Contains no Teenage Engineering firmware, firmware image, keys, fonts or artwork. Builds against the GPL-3.0 kennel / Opus plugin interfaces, which carry the GPL section 7 permission to combine with the OP-1 firmware.
- **CLEAR:** Built plugin files in the repository are accompanied by their complete source, as the GPL requires.
- **Changed:** Added the independent-project disclaimer to the README (the NOTICE already had one).
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Op-1-accordion/blob/main/COMPLIANCE_AUDIT.md)

#### [Project_Bloodmoon](https://github.com/SammiBabe666/Project_Bloodmoon)

- **CLEAR:** Original synth plugin, GPL-3.0-or-later; NOTICE carries op1r-src's terms and credits the MIT-licensed Mutable Instruments and op1hacks parts.
- **CLEAR:** Contains no Teenage Engineering firmware, firmware image, keys, fonts or artwork. Builds against the GPL-3.0 kennel / Opus plugin interfaces, which carry the GPL section 7 permission to combine with the OP-1 firmware.
- **CLEAR:** Built plugin files in the repository are accompanied by their complete source, as the GPL requires.
- **CLEAR:** Pirata One font (test renders only) is SIL Open Font License, with OFL.txt beside it.
- **LOW:** 'Bloodmoon' is a common phrase; the project uses no game or film artwork.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Project_Bloodmoon/blob/main/COMPLIANCE_AUDIT.md)

#### [Project_Erdtree](https://github.com/SammiBabe666/Project_Erdtree)

- **CLEAR:** Original synth plugin, GPL-3.0-or-later; NOTICE carries kennel's and op1r-src's terms.
- **CLEAR:** Contains no Teenage Engineering firmware, firmware image, keys, fonts or artwork. Builds against the GPL-3.0 kennel / Opus plugin interfaces, which carry the GPL section 7 permission to combine with the OP-1 firmware.
- **CLEAR:** Built plugin files in the repository are accompanied by their complete source, as the GPL requires.
- **LOW:** The name echoes Elden Ring. No game audio, art or text is included and the README disclaims affiliation; keep game assets out.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Project_Erdtree/blob/main/COMPLIANCE_AUDIT.md)

#### [Project_Hollow_Saint](https://github.com/SammiBabe666/Project_Hollow_Saint)

- **CLEAR:** Cathedral of the Hollow Saint: original hurdy-gurdy synth, GPL-3.0-or-later. NOTICE lists the kennel interfaces, the polyBLEP formulation, the preset writer and the host test mocks taken from other GPL authors. Artwork, synthesis design and presets are original.
- **CLEAR:** Contains no Teenage Engineering firmware, firmware image, keys, fonts or artwork. Builds against the GPL-3.0 kennel / Opus plugin interfaces, which carry the GPL section 7 permission to combine with the OP-1 firmware.
- **CLEAR:** Built plugin files in the repository are accompanied by their complete source, as the GPL requires.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Project_Hollow_Saint/blob/main/COMPLIANCE_AUDIT.md)

#### [Rooms-inspo-from-Death-by-Audio-op-1-opus2](https://github.com/SammiBabe666/Rooms-inspo-from-Death-by-Audio-op-1-opus2)

- **CLEAR:** Original reverb plugin for Opus 2. third_party/opus-plugin-kit is LizardMan's GPL-3.0 kit with its LICENSE; docs/CREDITS.md lists sources.
- **CLEAR:** Contains no Teenage Engineering firmware, firmware image, keys, fonts or artwork. Builds against the GPL-3.0 kennel / Opus plugin interfaces, which carry the GPL section 7 permission to combine with the OP-1 firmware.
- **CLEAR:** Built plugin files in the repository are accompanied by their complete source, as the GPL requires.
- **LOW:** Inspired by the idea of the Death By Audio ROOMS pedal. The README says the sound and art are original and that it isn't affiliated with Death By Audio or Teenage Engineering. 'Death by Audio' appears in the repository name: fine as a description, but avoid it in the product's own name or branding.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Rooms-inspo-from-Death-by-Audio-op-1-opus2/blob/main/COMPLIANCE_AUDIT.md)

#### [Studder-and-Reverb-port-to-Opus](https://github.com/SammiBabe666/Studder-and-Reverb-port-to-Opus)

- **CLEAR:** Ports of Hundekraft's Reverb and STUTTER (GPL-3.0-or-later) to Opus 2. Originals kept unchanged in third_party/; changes documented in docs/MODIFICATIONS.md and docs/diffs/ (GPL section 5). The Elements reverb's MIT notice (Emilie Gillet) is in LICENSE.elements.
- **CLEAR:** Contains no Teenage Engineering firmware, firmware image, keys, fonts or artwork. Builds against the GPL-3.0 kennel / Opus plugin interfaces, which carry the GPL section 7 permission to combine with the OP-1 firmware.
- **CLEAR:** Built plugin files in the repository are accompanied by their complete source, as the GPL requires.
- **LOW:** STUTTER reads three words of the running firmware's RAM at known addresses, as kennel does. That is interoperability; no firmware code is copied.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Studder-and-Reverb-port-to-Opus/blob/main/COMPLIANCE_AUDIT.md)

#### [The-Bronze-Choir](https://github.com/SammiBabe666/The-Bronze-Choir)

- **CLEAR:** Original Opus 2 plugin, GPL-3.0. third_party/opus-plugin-kit is LizardMan's GPL-3.0 kit with its LICENSE.
- **CLEAR:** Contains no Teenage Engineering firmware, firmware image, keys, fonts or artwork. Builds against the GPL-3.0 kennel / Opus plugin interfaces, which carry the GPL section 7 permission to combine with the OP-1 firmware.
- **CLEAR:** Built plugin files in the repository are accompanied by their complete source, as the GPL requires.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/The-Bronze-Choir/blob/main/COMPLIANCE_AUDIT.md)

#### [OP-1_Plugin_videomaker](https://github.com/SammiBabe666/OP-1_Plugin_videomaker)

- **CLEAR:** Original tooling that renders plugin demo videos, GPL-3.0. Python dependencies are installed by the user, not shipped.
- **CLEAR:** Contains no Teenage Engineering firmware, firmware image, keys, fonts or artwork. Builds against the GPL-3.0 kennel / Opus plugin interfaces, which carry the GPL section 7 permission to combine with the OP-1 firmware.
- **CLEAR:** Built plugin files in the repository are accompanied by their complete source, as the GPL requires.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/OP-1_Plugin_videomaker/blob/main/COMPLIANCE_AUDIT.md)

#### [op1-tarot-reader-for-HK](https://github.com/SammiBabe666/op1-tarot-reader-for-HK)

- **CLEAR:** TAROT ORACLE: an original kennel feature plugin, GPL-3.0-or-later with the OP-1 firmware permission.
- **CLEAR:** Contains no Teenage Engineering firmware, firmware image, keys, fonts or artwork. Builds against the GPL-3.0 kennel / Opus plugin interfaces, which carry the GPL section 7 permission to combine with the OP-1 firmware.
- **CLEAR:** Built plugin files in the repository are accompanied by their complete source, as the GPL requires.
- **CLEAR:** Card art: Pamela Colman Smith's 1909 Rider-Waite-Smith deck, public domain. Interpretations: new text based on A. E. Waite's 1910 Pictorial Key to the Tarot, public domain; the source keywords are listed in data/waite_notes.txt.
- **Changed:** Added the independent-project disclaimer to the README (the NOTICE already excluded the firmware).
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/op1-tarot-reader-for-HK/blob/main/COMPLIANCE_AUDIT.md)

#### [Project_1320_perc](https://github.com/SammiBabe666/Project_1320_perc)

- **CLEAR:** No audio is in the repository. The engine's sound bank is built by each user from their own EP-1320 exports; md_bank.h and built plugins are git-ignored, and the README tells people not to share builds.
- **CLEAR:** Code is GPL-3.0-or-later with the OP-1 firmware permission (ep1320/LICENSE, ep1320/NOTICE). The control-layout idea credited to GIN (MIT) uses none of its code.
- **MEDIUM:** ep1320/p_peaks.h holds small waveform-outline tables (96 × 48 bytes) computed from the EP-1320 sounds for the screen, and ep1320/md_names.h holds the EP-1320's sound names. These are derived facts rather than audio and are likely fine, but they come from Teenage Engineering's sounds.
- **CLEAR:** medieval-source.zip holds the older engine's source and tests only, no audio or built files (checked).
- **Open:** Human review of p_peaks.h and md_names.h. If you'd rather be strict, the peak tables can be generated at build time from the user's own exports, like md_bank.h.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Project_1320_perc/blob/main/COMPLIANCE_AUDIT.md)

#### [PROJECT-DRIFTMAKER](https://github.com/SammiBabe666/PROJECT-DRIFTMAKER)

- **CLEAR:** README only: an idea for an OP-1 drone 'inspired by FabulaAudio'. No code or assets yet.
- **LOW:** Naming another maker as an inspiration is fine; don't use their name or branding as this project's name.
- **Changed:** Added the independent-project disclaimer to the README.
- **Open:** When code is added: add a LICENSE.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/PROJECT-DRIFTMAKER/blob/main/COMPLIANCE_AUDIT.md)

### OP-XY machines (Open-XY SDK)

#### [Daath-OP-XY-WitchHouse-engine](https://github.com/SammiBabe666/Daath-OP-XY-WitchHouse-engine)

- **CLEAR:** Original Open-XY machine, MIT licence.
- **CLEAR:** Builds against the public Open-XY SDK headers (MIT); the SDK is not copied into the repository. No Teenage Engineering firmware, fonts, artwork or product photos.
- **Changed:** Added the independent-project disclaimer to the README.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Daath-OP-XY-WitchHouse-engine/blob/main/COMPLIANCE_AUDIT.md)

#### [Diabolus-Portative](https://github.com/SammiBabe666/Diabolus-Portative)

- **CLEAR:** Original Open-XY machine, MIT licence.
- **CLEAR:** Builds against the public Open-XY SDK headers (MIT); the SDK is not copied into the repository. No Teenage Engineering firmware, fonts, artwork or product photos.
- **INFO:** The history scan flagged one key-shaped string; it is inside encoded binary data, not a credential.
- **Changed:** Added the independent-project disclaimer to the README.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Diabolus-Portative/blob/main/COMPLIANCE_AUDIT.md)

#### [MedievalWind-for-open-XY-](https://github.com/SammiBabe666/MedievalWind-for-open-XY-)

- **CLEAR:** Original Open-XY machine, MIT licence.
- **CLEAR:** Builds against the public Open-XY SDK headers (MIT); the SDK is not copied into the repository. No Teenage Engineering firmware, fonts, artwork or product photos.
- **Changed:** Added the independent-project disclaimer to the README.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/MedievalWind-for-open-XY-/blob/main/COMPLIANCE_AUDIT.md)

#### [Fujara-Flute-for-XY](https://github.com/SammiBabe666/Fujara-Flute-for-XY)

- **CLEAR:** Original Open-XY machine, MIT licence; THIRD_PARTY_NOTICES.md lists the SDK, the reference machines read as examples (no code copied) and the tools and fonts used only to render media.
- **CLEAR:** Builds against the public Open-XY SDK headers (MIT); the SDK is not copied into the repository. No Teenage Engineering firmware, fonts, artwork or product photos.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/Fujara-Flute-for-XY/blob/main/COMPLIANCE_AUDIT.md)

#### [open-xy-hurdygurdy-fork](https://github.com/SammiBabe666/open-xy-hurdygurdy-fork)

- **CLEAR:** Hurdy Gurdy is Nola Drift's instrument, migrated to the Open-XY SDK. PROVENANCE.md records the source archive.
- **MEDIUM:** LICENSE is a record of permission to publish and distribute, not a general licence. Other people therefore have no stated right to copy or modify the code. LICENSE.header carries the Open-XY contributors' MIT notice for SDK-derived parts. The repository's own rules say not to invent or broaden licence terms, so nothing was changed.
- **CLEAR:** No Teenage Engineering firmware, fonts or artwork.
- **Open:** Owner decision: add a general licence (e.g. MIT, like the SDK and the other OP-XY machines), or keep the permission record as it is.
- Note: [COMPLIANCE_AUDIT.md](https://github.com/SammiBabe666/open-xy-hurdygurdy-fork/blob/main/COMPLIANCE_AUDIT.md)

## Tests performed

- **Medieval FX Collection:** both packs' `config.json` and effects-only configs pass `tools/validate.py`. The browser sample builder and `tools/make_samples.py` were run on the same stand-in audio and produced files of identical length, format and peak level, and the built packs validate. Not yet tried with real EP-1320 exports or on the mic.
- **FX-MIC hub:** all 11 Node test files pass (stability, USB install, workshop, share, chain, characters, GTM, SEO, stats, Bloodborne, Lands Between). ND FX Maker, the Medieval page, the home page and the installation assistant load in Chrome with no page errors.
- **NolaDrift.com:** the site build and `scripts/check.mjs` pass (all internal links and assets resolve).
- **Everywhere:** credential scan of every working tree and full Git history (one key-shaped match, in Diabolus-Portative, is inside encoded binary data and is not a credential).
- **Not performed in this pass:** a line-by-line code-quality and refactoring review of every repository, and builds of the OP-1 / OP-XY plugins (they need their toolchains). Behaviour was preserved by changing no plugin code.

## Unresolved: needs a human decision or review

1. **WitchHouseFXforep2350** and **ep-2350-fx-pack-by-Nola-Drift** state no licence (all rights reserved by default). Choose one; CC BY 4.0 would match the other collections.
2. **open-xy-hurdygurdy-fork** has a distribution-permission record instead of a general licence. Choose whether to add one.
3. **Project_1320_perc:** `p_peaks.h` (waveform outlines) and `md_names.h` (sound names) are derived from the EP-1320's sounds. Probably fine; review, or generate them at build time from the user's own exports.
4. **Medieval FX Collection:** the removed EP-1320 files remain in that repository's earlier Git history. Purging them requires rewriting published history, which this audit deliberately did not do.
5. **Sites without a LICENSE** (FX-MIC hub top level, NolaDrift.com, the Daily Drift) are all rights reserved by default. That's fine for personal sites; it's an owner decision whether to open anything up.

## Safety rules followed

- No repository, project or feature was deleted. Removing the EP-1320 sounds is documented, with a replacement path (the sample builder and effects-only configs).
- Backup branches `backup/pre-compliance-audit-2026-12-14` were pushed before the substantial changes (Medieval FX Collection, FX-MIC hub, NolaDrift.com). Documentation-only changes elsewhere are single commits on top of the existing history.
- No published Git history was rewritten. Existing copyright notices and licence obligations were kept. No new third-party dependencies were added to any repository.

## Limits

This is a self-audit, not legal advice. It reports what was checked and found; it does not certify that a project is free of every possible claim. Anything marked for review should go to someone qualified if it matters commercially.

*Independent community-developed project. Not affiliated with, endorsed by, sponsored by, or officially connected to Teenage Engineering AB. Teenage Engineering and its product names are trademarks of their respective owners. Product names are referenced solely to identify compatibility and intended use.*
