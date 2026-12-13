// Package Drift Glyphs — Nola Drift for release.
//
//   python3 font/build/build_font.py   (makes font/exports/v<version>/)
//   node font/build/package.mjs        (this: docs, PDFs, specimen, ZIP, site copies)
//   or both:  npm run font
//
// From font/exports/v<version>/ and alphabet/mapping.json it writes:
//   font/documentation/  README.md, CHARACTER-MAP.md, Drift-Glyphs-Character-Map.csv,
//                        Drift-Glyphs-Installation-Guide.pdf
//   font/specimens/      Drift-Glyphs-Alphabet-Reference.pdf, specimen.png
//   font/exports/v<version>/Nola-Drift-Drift-Glyphs-Font-v<major.minor>.zip
//   public/downloads/drift-glyphs/   the files offered on /decoder/
//   public/fonts/drift-glyphs.woff2  the copy the site itself uses
// PDFs are printed by a headless browser using the font itself (set CHROME_PATH to use a
// local Chrome instead of Playwright's).

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import JSZip from 'jszip';
import { chromium } from 'playwright';

const root = new URL('../..', import.meta.url).pathname;
const info = JSON.parse(readFileSync(join(root, 'font/source/fontinfo.json'), 'utf8'));
const map = JSON.parse(readFileSync(join(root, 'alphabet/mapping.json'), 'utf8'));
const V = info.version, VSHORT = V.split('.').slice(0, 2).join('.');
const exp = join(root, 'font/exports', `v${V}`);
const PS = info.postScriptName;
if (!existsSync(join(exp, `${PS}.otf`))) throw new Error(`no font in font/exports/v${V}: run python3 font/build/build_font.py first`);
const docs = join(root, 'font/documentation'), spec = join(root, 'font/specimens'), pub = join(root, 'public/downloads/drift-glyphs');
for (const d of [docs, spec, pub]) mkdirSync(d, { recursive: true });

const chars = map.characters.filter((c) => c.status === 'confirmed');
const left = map.characters.filter((c) => c.status !== 'confirmed');
const pua = (u) => String.fromCodePoint(parseInt(u.slice(2), 16));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const keys = (c) => c.latin ? (c.kind === 'letter' ? `${c.latin} ${c.latin.toLowerCase()}` : c.latin) : '';
const date = map.approved;

// ── character map: CSV + Markdown ───────────────────────────
const csvq = (s) => `"${String(s).replace(/"/g, '""')}"`;
const csv = ['keys,character_id,name,kind,code_point,glyph_source,alternate_code_points,alternate_sources,status',
  ...chars.map((c) => [keys(c), c.id, c.name, c.kind, c.pua, c.glyph, c.alternates.map((a) => a.pua).join(' '), c.alternates.map((a) => a.glyph).join(' '), c.status].map(csvq).join(','))].join('\n') + '\n';
writeFileSync(join(docs, 'Drift-Glyphs-Character-Map.csv'), csv);
const md = `# Drift Glyphs — character map (v${V})

Type the key and the font draws the glyph. Upper- and lowercase letters share one glyph.
Every glyph also has its own code point in the Unicode Private Use Area; that is how
alternate forms and ceremonial marks are reached, and how glyph text is copied and decoded.
“Source” is the glyph’s place on Nola Drift’s original page: DG-row-position.

| Keys | Character | Code point | Source | Alternate (ss01) |
|---|---|---|---|---|
${chars.map((c) => `| ${c.latin ? keys(c).split(' ').map((k) => '`' + (k === '|' ? '\\|' : k) + '`').join(' ') : '—'} | ${c.name} (\`${c.id}\`) | ${c.pua} | ${c.glyph} | ${c.alternates.map((a) => `${a.pua} (${a.glyph})`).join(', ') || '—'} |`).join('\n')}

Also mapped, so typed text keeps working: ‘ ’ → the apostrophe glyph, “ ” → the quotation mark glyph, ‐ ‑ → the hyphen glyph, — (long dash) → the pause mark.
Every other character has no glyph and falls back to your app’s ordinary font: nothing is ever drawn with a look-alike.
`;
writeFileSync(join(docs, 'CHARACTER-MAP.md'), md);

// ── README ──────────────────────────────────────────────────
const readme = `# Drift Glyphs — Nola Drift · version ${V}

*${info.description}*

Drift Glyphs is the written form of the Drift: an installable typeface made from Nola Drift’s
own hand-drawn alphabet. Each glyph was drawn in ink, one to a square of graph paper, then traced
without redrawing, so the font keeps the irregular, living line of the handwriting. Glyphs keep
the size and height they were written at; they rise and fall like a hand writing, not like type.

The alphabet is part of The Low Way: its written language. Read about it in The Low Way,
Part XVI, “The Written Language of the Drift”: https://noladrift.com/the-low-way/#written-language
Learn it, read the hidden messages and write your own in the Drift Decoder: https://noladrift.com/decoder/

## What’s in this package

- \`${PS}.otf\` — OpenType (CFF). Best for Mac and design apps.
- \`${PS}.ttf\` — TrueType. Best for Windows and Office.
- \`${PS}.woff2\`, \`${PS}.woff\` — for websites only.
- \`Drift-Glyphs-Installation-Guide.pdf\` — step-by-step installing.
- \`Drift-Glyphs-Alphabet-Reference.pdf\` — the whole alphabet on one printable sheet.
- \`CHARACTER-MAP.md\`, \`Drift-Glyphs-Character-Map.csv\` — which key gives which glyph.
- \`LICENSE.txt\`

## Installing

**Windows:** extract the ZIP (right-click → Extract All), right-click \`${PS}.ttf\` or \`.otf\` → Install
(or Install for all users). Restart apps that were open.

**macOS:** double-click \`${PS}.otf\`; Font Book opens; choose Install. Restart apps that were open.

**iPhone and iPad:** iOS only installs fonts through an app that provides them (a font-installer
app from the App Store, or an app with its own font import). Installed fonts then appear only in
apps that support custom fonts, not everywhere. To simply make glyph art, use the Message
Laboratory in the Drift Decoder: it saves your words as a PNG or SVG with nothing to install.

**Android:** no built-in way to add a system font; apps with their own font import can use the TTF.

**Websites:** use the WOFF2.

\`\`\`css
@font-face { font-family: "Drift Glyphs"; src: url("${PS}.woff2") format("woff2"); font-display: swap; }
.drift { font-family: "Drift Glyphs"; }
.drift-second-hand { font-feature-settings: "ss01"; }
\`\`\`

## Typing with it

Choose “Drift Glyphs” as the font and type as usual. A–Z and a–z give the same glyph (the script
has no capitals), 0–9 give the numbers, and \`. , ? ! ' - : ; "\` the punctuation. A space is a space.
Characters the alphabet doesn’t hold (é, &, @ …) are not in the font, so your app shows them in its
ordinary font: nothing is disguised as a glyph it isn’t.

**Alternate forms (“second hand”):** A to T each have a second written form, in the stylistic set
ss01 (also under Stylistic Alternates). Turn it on where your app offers OpenType features
(Adobe apps: OpenType panel; Affinity: Typography panel; CSS: \`font-feature-settings: "ss01"\`).

**Ceremonial marks** (the opening mark, the closing mark, the seal, the pause) have no key. Insert
them by code point (see the map; Mac: Character Viewer ⌃⌘Space; Windows/Word: type the code, then Alt+X)
or copy them from the Decoder, where they are written {open} {close} {seal} {pause}.

## Key map

${chars.map((c) => `- ${c.latin ? keys(c) : `{${c.id.replace('dg-', '')}}`} → ${c.name} · ${c.pua}${c.alternates.length ? ` · alternate ${c.alternates.map((a) => a.pua).join(', ')}` : ''}`).join('\n')}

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

${V} · ${date} · ${chars.length} characters (26 letters, 10 numbers, 9 punctuation marks, 4 ceremonial marks) and
${chars.reduce((s, c) => s + c.alternates.length, 0)} alternate forms. Every mapping in this font was approved by Nola Drift.${left.length ? ` Left out until approved: ${left.map((c) => c.id).join(', ')}.` : ''}
Released versions are kept in font/exports/ of the noladrift.com repository and are never overwritten.

${info.copyright}. ${info.license}
`;
writeFileSync(join(docs, 'README.md'), readme);
const license = `${info.familyName} — Nola Drift, version ${V}\n${info.copyright}.\n\n${info.license}\n\nThe glyphs are Nola Drift’s own hand-drawn letterforms.\n`;

// ── PDFs and specimen (printed with the real font) ──────────
const fontUrl = 'file://' + join(exp, `${PS}.otf`);
const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
@font-face{font-family:"Drift Glyphs";src:url("${fontUrl}")}
@page{size:A4;margin:16mm 16mm 18mm}
body{font-family:"IM Fell English",Georgia,"Times New Roman",serif;color:#19141f;font-size:10.5pt;line-height:1.5}
.sheet{background:#efe6d2}
h1{font-weight:400;font-size:24pt;margin:0 0 2mm;letter-spacing:.02em}
h2{font-weight:400;font-size:13pt;margin:6mm 0 2mm;color:#6b2a5a;break-after:avoid}
.sub{font-style:italic;color:#5b4a5e;margin:0 0 5mm}
.dg{font-family:"Drift Glyphs"}
.mono{font-family:Menlo,Consolas,monospace;font-size:8pt;color:#5b4a5e}
ol,ul{padding-left:5mm} li{margin:1mm 0}
pre{font-family:Menlo,Consolas,monospace;font-size:8.5pt;background:#f2ece0;border:.3mm solid #c9b896;padding:3mm;white-space:pre-wrap}
.grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2mm}
.cell{border:.3mm solid #b9a782;border-radius:1mm;padding:1.5mm 1mm 1mm;text-align:center;break-inside:avoid;background:#f6f0e2}
.cell .g{font-family:"Drift Glyphs";font-size:24pt;line-height:1.45;height:13mm;overflow:visible}
.cell .l{font-size:11pt}
.cell .a{font-family:"Drift Glyphs";font-size:12pt;color:#6b2a5a}
.frame{border:.6mm solid #8a3a6a;outline:.25mm solid #19141f;outline-offset:1.2mm;padding:7mm 8mm;min-height:250mm;box-sizing:border-box}
.line{font-family:"Drift Glyphs";font-size:22pt;line-height:1.6}
.foot{margin-top:5mm;font-size:8.5pt;color:#5b4a5e}
</style></head><body>${body}</body></html>`;
const cell = (c) => `<div class="cell"><div class="g">${esc(pua(c.pua))}</div><div class="l">${esc(c.latin ?? `{${c.id.replace('dg-', '')}}`)}</div><div class="mono">${esc(c.id)} · ${esc(c.pua)}</div>${c.alternates.length ? `<div class="a">${c.alternates.map((a) => esc(pua(a.pua))).join(' ')}</div>` : ''}</div>`;
const sheetHtml = page('Drift Glyphs — alphabet reference', `<div class="frame">
<h1>The Drift Glyph Alphabet</h1><p class="sub">Drift Glyphs — Nola Drift · version ${V} · the written language of The Low Way</p>
<h2>Letters</h2><div class="grid">${chars.filter((c) => c.kind === 'letter').map(cell).join('')}</div>
<h2>Numbers</h2><div class="grid">${chars.filter((c) => c.kind === 'number').map(cell).join('')}</div>
<h2>Punctuation and ceremonial marks</h2><div class="grid">${chars.filter((c) => c.kind === 'punctuation' || c.kind === 'ceremonial').map(cell).join('')}</div>
<h2>In use</h2><p class="line">THE DRIFT REMEMBERS</p><p class="mono">THE DRIFT REMEMBERS</p>
<p class="foot">Small magenta glyphs are the second hand (alternate forms, OpenType ss01). One glyph serves both capital and small letter. Ceremonial marks are written {open} {close} {seal} {pause} in the Drift Decoder · noladrift.com/decoder</p></div>`);
const guideHtml = page('Drift Glyphs — installation guide', `<h1>Installing Drift Glyphs</h1><p class="sub">Drift Glyphs — Nola Drift · version ${V}</p>
<p class="line">WELCOME, READER.</p>
<p>Drift Glyphs works by mapping your ordinary keyboard to the glyphs: choose the font, type <b>A</b>, and the glyph for A appears. Capital and small letters share one glyph.</p>
<h2>Windows</h2><ol><li>Download <span class="mono">Nola-Drift-Drift-Glyphs-Font-v${VSHORT}.zip</span> (or the TTF/OTF on its own).</li><li>Extract the package: right-click the ZIP → Extract All.</li><li>Right-click <span class="mono">${PS}.ttf</span> (or .otf) → Install, or Install for all users.</li><li>Restart any app that was open, then choose “Drift Glyphs” in its font list.</li></ol>
<h2>macOS</h2><ol><li>Download the font and double-click <span class="mono">${PS}.otf</span>.</li><li>Font Book opens. Choose Install.</li><li>Restart any app that was open.</li></ol>
<h2>iPhone and iPad</h2><p>iOS installs fonts only through a compatible font-installation app or an app with its own font import, and installed fonts appear only in apps that support custom fonts, not in every app. If you simply want to create and save glyph artwork, the Message Laboratory in the Drift Decoder (noladrift.com/decoder) draws your words and saves them as an image, with nothing to install.</p>
<h2>Android</h2><p>There is no built-in way to add a system font. Apps with their own font import can use the TTF.</p>
<h2>Websites</h2><p>WOFF2 is meant for embedding in websites:</p><pre>@font-face {
  font-family: "Drift Glyphs";
  src: url("${PS}.woff2") format("woff2");
  font-display: swap;
}
.drift { font-family: "Drift Glyphs"; }
.drift-second-hand { font-feature-settings: "ss01"; }</pre>
<h2>Alternate forms and ceremonial marks</h2><p>A to T each have a second form in the stylistic set ss01 (Stylistic Alternates). The four ceremonial marks and every alternate also have their own Private Use Area code point: see CHARACTER-MAP.md, or copy them from the Decoder.</p>
<h2>Known limits</h2><ul><li>Some apps cannot use installed fonts (web-based editors such as Google Docs).</li><li>Characters the alphabet doesn’t hold (é, &amp;, @) appear in your app’s ordinary font.</li><li>Line height is generous because some glyphs rise high, as they did on the page.</li></ul>
<p class="foot">${esc(info.copyright)}. ${esc(info.license)}</p>`);

const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};
const browser = await chromium.launch(launch);
const pg = await browser.newPage();
async function pdf(html, file) {
  writeFileSync(join(root, 'font/build/.tmp.html'), html);
  await pg.goto('file://' + join(root, 'font/build/.tmp.html'));
  await pg.evaluate(() => document.fonts.ready);
  const ok = await pg.evaluate(() => document.fonts.check('24pt "Drift Glyphs"', ''));
  if (!ok) throw new Error('Drift Glyphs did not load for ' + file);
  await pg.emulateMedia({ media: 'print' });
  await pg.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
}
await pdf(sheetHtml, join(spec, 'Drift-Glyphs-Alphabet-Reference.pdf'));
await pdf(guideHtml, join(docs, 'Drift-Glyphs-Installation-Guide.pdf'));
// specimen image
await pg.setViewportSize({ width: 1200, height: 1700 });
await pg.emulateMedia({ media: 'screen' });
writeFileSync(join(root, 'font/build/.tmp.html'), sheetHtml.replace('<body>', '<body class="sheet" style="margin:30px">'));
await pg.goto('file://' + join(root, 'font/build/.tmp.html'));
await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: join(spec, 'specimen.png'), fullPage: true });
await browser.close();

// ── ZIP + site copies ───────────────────────────────────────
const zipName = `Nola-Drift-Drift-Glyphs-Font-v${VSHORT}.zip`;
const zip = new JSZip();
const dir = zip.folder(`Drift-Glyphs-v${V}`);
for (const ext of ['otf', 'ttf', 'woff2', 'woff']) dir.file(`${PS}.${ext}`, readFileSync(join(exp, `${PS}.${ext}`)));
dir.file('README.md', readme);
dir.file('LICENSE.txt', license);
dir.file('CHARACTER-MAP.md', md);
dir.file('Drift-Glyphs-Character-Map.csv', csv);
dir.file('Drift-Glyphs-Installation-Guide.pdf', readFileSync(join(docs, 'Drift-Glyphs-Installation-Guide.pdf')));
dir.file('Drift-Glyphs-Alphabet-Reference.pdf', readFileSync(join(spec, 'Drift-Glyphs-Alphabet-Reference.pdf')));
const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 }, date: new Date(date + 'T12:00:00Z') });
writeFileSync(join(exp, zipName), buf);
for (const f of [zipName, `${PS}.otf`, `${PS}.ttf`, `${PS}.woff2`]) copyFileSync(join(exp, f), join(pub, f));
copyFileSync(join(docs, 'Drift-Glyphs-Installation-Guide.pdf'), join(pub, 'Drift-Glyphs-Installation-Guide.pdf'));
copyFileSync(join(spec, 'Drift-Glyphs-Alphabet-Reference.pdf'), join(pub, 'Drift-Glyphs-Alphabet-Reference.pdf'));
copyFileSync(join(docs, 'Drift-Glyphs-Character-Map.csv'), join(pub, 'Drift-Glyphs-Character-Map.csv'));
copyFileSync(join(exp, `${PS}.woff2`), join(root, 'public/fonts/drift-glyphs.woff2'));
writeFileSync(join(root, 'font/build/.tmp.html'), '');
console.log(`packaged Drift Glyphs v${V}: ${zipName} (${Math.round(buf.length / 1024)} KB), PDFs, specimen; copied to public/downloads/drift-glyphs/`);
