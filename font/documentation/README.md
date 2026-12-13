# Drift Glyphs — Nola Drift · version 1.0.0

*A handwritten language preserved in ink, shadow, and memory. The written form of the Drift, created as an extension of The Low Way.*

Drift Glyphs is the written form of the Drift: an installable typeface made from Nola Drift’s
own hand-drawn alphabet. Each glyph was drawn in ink, one to a square of graph paper, then traced
without redrawing, so the font keeps the irregular, living line of the handwriting. Glyphs keep
the size and height they were written at; they rise and fall like a hand writing, not like type.

The alphabet is part of The Low Way: its written language. Read about it in The Low Way,
Part XVI, “The Written Language of the Drift”: https://noladrift.com/the-low-way/#written-language
Learn it, read the hidden messages and write your own in the Drift Decoder: https://noladrift.com/decoder/

## What’s in this package

- `DriftGlyphs-Regular.otf` — OpenType (CFF). Best for Mac and design apps.
- `DriftGlyphs-Regular.ttf` — TrueType. Best for Windows and Office.
- `DriftGlyphs-Regular.woff2`, `DriftGlyphs-Regular.woff` — for websites only.
- `Drift-Glyphs-Installation-Guide.pdf` — step-by-step installing.
- `Drift-Glyphs-Alphabet-Reference.pdf` — the whole alphabet on one printable sheet.
- `CHARACTER-MAP.md`, `Drift-Glyphs-Character-Map.csv` — which key gives which glyph.
- `LICENSE.txt`

## Installing

**Windows:** extract the ZIP (right-click → Extract All), right-click `DriftGlyphs-Regular.ttf` or `.otf` → Install
(or Install for all users). Restart apps that were open.

**macOS:** double-click `DriftGlyphs-Regular.otf`; Font Book opens; choose Install. Restart apps that were open.

**iPhone and iPad:** iOS only installs fonts through an app that provides them (a font-installer
app from the App Store, or an app with its own font import). Installed fonts then appear only in
apps that support custom fonts, not everywhere. To simply make glyph art, use the Message
Laboratory in the Drift Decoder: it saves your words as a PNG or SVG with nothing to install.

**Android:** no built-in way to add a system font; apps with their own font import can use the TTF.

**Websites:** use the WOFF2.

```css
@font-face { font-family: "Drift Glyphs"; src: url("DriftGlyphs-Regular.woff2") format("woff2"); font-display: swap; }
.drift { font-family: "Drift Glyphs"; }
.drift-second-hand { font-feature-settings: "ss01"; }
```

## Typing with it

Choose “Drift Glyphs” as the font and type as usual. A–Z and a–z give the same glyph (the script
has no capitals), 0–9 give the numbers, and `. , ? ! ' - : ; "` the punctuation. A space is a space.
Characters the alphabet doesn’t hold (é, &, @ …) are not in the font, so your app shows them in its
ordinary font: nothing is disguised as a glyph it isn’t.

**Alternate forms (“second hand”):** A to T each have a second written form, in the stylistic set
ss01 (also under Stylistic Alternates). Turn it on where your app offers OpenType features
(Adobe apps: OpenType panel; Affinity: Typography panel; CSS: `font-feature-settings: "ss01"`).

**Ceremonial marks** (the opening mark, the closing mark, the seal, the pause) have no key. Insert
them by code point (see the map; Mac: Character Viewer ⌃⌘Space; Windows/Word: type the code, then Alt+X)
or copy them from the Decoder, where they are written {open} {close} {seal} {pause}.

## Key map

- A a → letter A · U+E000 · alternate U+E100
- B b → letter B · U+E001 · alternate U+E101
- C c → letter C · U+E002 · alternate U+E102
- D d → letter D · U+E003 · alternate U+E103
- E e → letter E · U+E004 · alternate U+E104
- F f → letter F · U+E005 · alternate U+E105
- G g → letter G · U+E006 · alternate U+E106
- H h → letter H · U+E007 · alternate U+E107
- I i → letter I · U+E008 · alternate U+E108
- J j → letter J · U+E009 · alternate U+E109
- K k → letter K · U+E00A · alternate U+E10A
- L l → letter L · U+E00B · alternate U+E10B
- M m → letter M · U+E00C · alternate U+E10C
- N n → letter N · U+E00D · alternate U+E10D
- O o → letter O · U+E00E · alternate U+E10E
- P p → letter P · U+E00F · alternate U+E10F
- Q q → letter Q · U+E010 · alternate U+E110
- R r → letter R · U+E011 · alternate U+E111
- S s → letter S · U+E012 · alternate U+E112
- T t → letter T · U+E013 · alternate U+E113
- U u → letter U · U+E014
- V v → letter V · U+E015
- W w → letter W · U+E016
- X x → letter X · U+E017
- Y y → letter Y · U+E018
- Z z → letter Z · U+E019
- 0 → number 0 · U+E01A
- 1 → number 1 · U+E01B
- 2 → number 2 · U+E01C
- 3 → number 3 · U+E01D
- 4 → number 4 · U+E01E
- 5 → number 5 · U+E01F
- 6 → number 6 · U+E020
- 7 → number 7 · U+E021
- 8 → number 8 · U+E022
- 9 → number 9 · U+E023
- . → full stop · U+E024
- , → comma · U+E025
- ? → question mark · U+E026
- ! → exclamation mark · U+E027
- ' → apostrophe · U+E028
- - → hyphen · U+E029
- : → colon · U+E02A
- ; → semicolon · U+E02B
- " → quotation mark · U+E02C
- {open} → the opening mark · U+E02D
- {close} → the closing mark · U+E02E
- {seal} → the seal · U+E02F
- {pause} → the pause · U+E030

Full table: CHARACTER-MAP.md.

## Known limits

- Tested in this release: installs and validates as OpenType (OTS); renders in Chrome, Safari,
  Firefox and Edge; typed text, uppercase/lowercase, numbers, punctuation, spaces and line breaks
  render with no missing glyphs. Check your own apps: some (notably parts of Microsoft Office on
  the web, Google Docs and Canva’s free tier) cannot use installed fonts at all.
- Letters have one form for both cases; there are no accented letters or symbols beyond those listed.
- No kerning: the spacing is the handwriting’s own, set by each glyph’s side bearings.
- Line height is generous (1.55 em) because some glyphs rise high, as they did on the page.
- Mobile: see the iPhone/iPad and Android notes above; not every mobile app can use a custom font.
- Glyph text copied into a place without the font shows as empty boxes or blanks: install the
  font, or paste it into the Decoder to read it.

## Version

1.0.0 · 2026-12-13 · 49 characters (26 letters, 10 numbers, 9 punctuation marks, 4 ceremonial marks) and
20 alternate forms. Every mapping in this font was approved by Nola Drift.
Released versions are kept in font/exports/ of the noladrift.com repository and are never overwritten.

Copyright © 2026 Nola Drift. Free to install and use for your own personal and creative work. Please do not sell the font itself or redistribute it as your own.
