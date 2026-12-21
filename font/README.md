# Drift Glyphs — Nola Drift (the font project)

The installable typeface of the Drift Glyph Alphabet. One source: `alphabet/mapping.json` and `alphabet/glyphs/`.

| Folder | Holds |
|---|---|
| `source/fontinfo.json` | Names, version, metrics, description, licence line. **Raise `version` for every release.** |
| `build/build_font.py` | Builds OTF (CFF), TTF, WOFF2, WOFF into `exports/v<version>/`. Refuses to overwrite a released version without `--force`. |
| `build/package.mjs` | README, character map (MD + CSV), installation guide PDF, alphabet reference PDF, specimen, ZIP; copies the release to `public/downloads/drift-glyphs/` and the site's `public/fonts/drift-glyphs.woff2`. |
| `exports/v1.0.0/` | The released files. Kept forever. |
| `documentation/`, `specimens/` | Generated docs, PDFs, specimen and typing photos. |
| `tests/` | `test_font.py` (structure, mapping, OTS validation, ZIP), `test-typing.mjs` (real typing in a browser, widths measured), `REPORT.md`. |
| `northern/` | The Northern dialect’s own font, same layout: `npm run font:northern`, `npm run font:northern:test`. |

```
pip install fonttools brotli opentype-sanitizer
npm run font         # build + package
npm run font:test    # both test suites (CHROME_PATH=/path/to/chrome to use a local Chrome)
```

How it maps: A–Z and a–z → the letter's glyph (no case), 0–9, `. , ? ! ' - : ; "` (curly quotes and ‐ too),
space and no-break space. Every glyph, the four ceremonial marks and all twenty alternates also sit at their
own Private Use Area code point (U+E000…, alternates U+E100…). Alternates are also reachable with the OpenType
features `ss01` and `salt`. Nothing else is mapped, so unsupported characters fall back to the app's own font.
