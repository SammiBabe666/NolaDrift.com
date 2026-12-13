# Drift Glyphs — character map (v1.1.0)

Type the key and the font draws the glyph. Upper- and lowercase letters share one glyph.
Every glyph also has its own code point in the Unicode Private Use Area; that is how
alternate forms and ceremonial marks are reached, and how glyph text is copied and decoded.
“Source” is the glyph’s place on Nola Drift’s original page: DG-row-position.

| Keys | Character | Code point | Source | Alternate (ss01) |
|---|---|---|---|---|
| `A` `a` | letter A (`dg-a`) | U+E000 | DG-0206 | U+E100 (DG-1814) |
| `B` `b` | letter B (`dg-b`) | U+E001 | DG-0618 | U+E101 (DG-1906) |
| `C` `c` | letter C (`dg-c`) | U+E002 | DG-0208 | U+E102 (DG-2005) |
| `D` `d` | letter D (`dg-d`) | U+E003 | DG-0216 | U+E103 (DG-2106) |
| `E` `e` | letter E (`dg-e`) | U+E004 | DG-0217 | U+E104 (DG-2113) |
| `F` `f` | letter F (`dg-f`) | U+E005 | DG-0503 | U+E105 (DG-2213) |
| `G` `g` | letter G (`dg-g`) | U+E006 | DG-0511 | U+E106 (DG-2314) |
| `H` `h` | letter H (`dg-h`) | U+E007 | DG-0512 | U+E107 (DG-2401) |
| `I` `i` | letter I (`dg-i`) | U+E008 | DG-0603 | U+E108 (DG-2607) |
| `J` `j` | letter J (`dg-j`) | U+E009 | DG-0612 | U+E109 (DG-2608) |
| `K` `k` | letter K (`dg-k`) | U+E00A | DG-0613 | U+E10A (DG-2615) |
| `L` `l` | letter L (`dg-l`) | U+E00B | DG-0703 | U+E10B (DG-2707) |
| `M` `m` | letter M (`dg-m`) | U+E00C | DG-3102 | U+E10C (DG-2708) |
| `N` `n` | letter N (`dg-n`) | U+E00D | DG-1009 | U+E10D (DG-2716) |
| `O` `o` | letter O (`dg-o`) | U+E00E | DG-1018 | U+E10E (DG-2816) |
| `P` `p` | letter P (`dg-p`) | U+E00F | DG-0204 | U+E10F (DG-2917) |
| `Q` `q` | letter Q (`dg-q`) | U+E010 | DG-1210 | U+E110 (DG-3003) |
| `R` `r` | letter R (`dg-r`) | U+E011 | DG-1211 | U+E111 (DG-3016) |
| `S` `s` | letter S (`dg-s`) | U+E012 | DG-1212 | U+E112 (DG-3117) |
| `T` `t` | letter T (`dg-t`) | U+E013 | DG-1216 | U+E113 (DG-3217) |
| `U` `u` | letter U (`dg-u`) | U+E014 | DG-1303 | — |
| `V` `v` | letter V (`dg-v`) | U+E015 | DG-1311 | — |
| `W` `w` | letter W (`dg-w`) | U+E016 | DG-0309 | — |
| `X` `x` | letter X (`dg-x`) | U+E017 | DG-0508 | — |
| `Y` `y` | letter Y (`dg-y`) | U+E018 | DG-1415 | — |
| `Z` `z` | letter Z (`dg-z`) | U+E019 | DG-1612 | — |
| `0` | number 0 (`dg-num-0`) | U+E01A | DG-1610 | — |
| `1` | number 1 (`dg-num-1`) | U+E01B | DG-1412 | — |
| `2` | number 2 (`dg-num-2`) | U+E01C | DG-1413 | — |
| `3` | number 3 (`dg-num-3`) | U+E01D | DG-1416 | — |
| `4` | number 4 (`dg-num-4`) | U+E01E | DG-1503 | — |
| `5` | number 5 (`dg-num-5`) | U+E01F | DG-1706 | — |
| `6` | number 6 (`dg-num-6`) | U+E020 | DG-1806 | — |
| `7` | number 7 (`dg-num-7`) | U+E021 | DG-2901 | — |
| `8` | number 8 (`dg-num-8`) | U+E022 | DG-1812 | — |
| `9` | number 9 (`dg-num-9`) | U+E023 | DG-1813 | — |
| `.` | full stop (`dg-period`) | U+E024 | DG-2103 | — |
| `,` | comma (`dg-comma`) | U+E025 | DG-3304 | — |
| `?` | question mark (`dg-question`) | U+E026 | DG-3306 | — |
| `!` | exclamation mark (`dg-exclaim`) | U+E027 | DG-3107 | — |
| `'` | apostrophe (`dg-apostrophe`) | U+E028 | DG-3308 | — |
| `-` | hyphen (`dg-hyphen`) | U+E029 | DG-3309 | — |
| `:` | colon (`dg-colon`) | U+E02A | DG-1107 | — |
| `;` | semicolon (`dg-semicolon`) | U+E02B | DG-3311 | — |
| `"` | quotation mark (`dg-quote`) | U+E02C | DG-0913 | — |
| — | the opening mark (`dg-open`) | U+E02D | DG-0104 | — |
| — | the closing mark (`dg-close`) | U+E02E | DG-3313 | — |
| — | the seal (`dg-seal`) | U+E02F | DG-0105 | — |
| — | the pause (`dg-pause`) | U+E030 | DG-0516 | — |

Also mapped, so typed text keeps working: ‘ ’ → the apostrophe glyph, “ ” → the quotation mark glyph, ‐ ‑ → the hyphen glyph, — (long dash) → the pause mark.
Every other character has no glyph and falls back to your app’s ordinary font: nothing is ever drawn with a look-alike.
