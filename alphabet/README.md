# The Drift Glyph Alphabet

The written language of the Drift and of The Low Way, made from Nola Drift's hand-drawn page of
glyphs (`source/reference.jpg`). **`mapping.json` is the one authoritative mapping.** The website, the
Decoder, the hidden inscriptions, The Low Way's Part XVI (page, PDF and EPUB) and the Drift Glyphs font
are all generated from it. Nothing else holds a letter-to-glyph table.

| Path | What it is |
|---|---|
| `mapping.json` | Every character: id (`dg-a`), Latin key, name, kind, glyph source (`DG-0206` = row 2, glyph 6 of the page), Private Use Area code point, alternate forms (second hand), status. Plus aliases (curly quotes) and each glyph's place on the page. |
| `source/reference.jpg` | The original page. |
| `source/catalogue.json` | All 578 glyphs cut from the page, with IDs and boxes (pink-marked ones flagged). |
| `source/approved-mapping-2026-12-13.json` | Nola's approval, exactly as exported from the mapping workbench. |
| `source/masks/DG-xxxx.png` | Each used glyph's own ink, cut from the page (black on white). |
| `glyphs/DG-xxxx.svg` | The traced vector of each glyph, in font units. Made by `tools/trace_glyphs.py`. |
| `tools/` | `trace_glyphs.py` (masks → vectors). `cat.py`, `pink3.py`, `build2.py`, `build3.py` are the scripts that first cut the page into glyphs and found the pink boxes (kept for the record; they need the working files they were run with). |

## Statuses

`confirmed` means approved by Nola Drift. Anything else is provisional: the engine, the Decoder, the font and
the Low Way chart leave it out (the chart lists it as provisional). Every character in version 1.0.0 is confirmed.

## Changing the alphabet

1. Edit `mapping.json` (e.g. point a character at a different `DG-` glyph). For a glyph not used before, add its
   entry under `glyphs` and its mask in `source/masks/` (cut with the tools).
2. `python3 alphabet/tools/trace_glyphs.py` (needs `pip install potracer opencv-python numpy`).
3. Raise `version` in `font/source/fontinfo.json` and run `npm run font` (a released version is never overwritten).
4. `npm run book` (Low Way PDF/EPUB), then `npm test` and `npm run check:drift`.
