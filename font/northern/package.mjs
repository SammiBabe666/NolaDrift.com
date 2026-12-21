// Package Northern Drift Glyphs for release (after python3 font/build/build_font.py --northern;
// npm run font:northern does it all). Same outputs as font/build/package.mjs, for the dialect:
// character map, README, installation guide and alphabet sheet (PDF), specimen, ZIP, and the
// copies in public/downloads/northern-drift-glyphs/ and public/fonts/northern-drift-glyphs.woff2.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import JSZip from 'jszip';
import { chromium } from 'playwright';

const root = new URL('../..', import.meta.url).pathname, here = join(root, 'font/northern');
const info = JSON.parse(readFileSync(join(here, 'source/fontinfo.json'), 'utf8'));
const map = JSON.parse(readFileSync(join(root, 'alphabet/northern/mapping.json'), 'utf8'));
const V = info.version, SHORT = V.split('.').slice(0, 2).join('.'), PS = info.postScriptName, DOC = info.docBase, NAME = info.familyName;
const exp = join(here, 'exports', `v${V}`), docs = join(here, 'documentation'), spec = join(here, 'specimens'), pub = join(root, 'public/downloads/northern-drift-glyphs');
for (const d of [docs, spec, pub]) mkdirSync(d, { recursive: true });
const chars = map.characters.filter((c) => c.status === 'confirmed');
const pua = (u) => String.fromCodePoint(parseInt(u.slice(2), 16));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const token = (c) => `{${c.id.slice(3)}}`;
const keys = (c) => (c.latin ? (c.kind === 'letter' ? `${c.latin} ${c.latin.toLowerCase()}` : c.latin) : '');
const zipName = `${info.zipBase}-v${SHORT}.zip`;

const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
const csv = ['keys,character_id,name,kind,code_point', ...chars.map((c) => [keys(c), c.id, c.name, c.kind, c.pua].map(q).join(','))].join('\n') + '\n';
const md = `# ${NAME} — character map (v${V})

Type the key and the font draws the glyph. Upper- and lowercase letters share one glyph.

| Keys | Character | Code point |
|---|---|---|
${chars.map((c) => `| ${c.latin ? keys(c).split(' ').map((k) => '`' + k + '`').join(' ') : '—'} | ${c.name} (\`${c.id}\`) | ${c.pua} |`).join('\n')}

Also mapped: ‘ ’ → the apostrophe glyph, “ ” → the quotation mark glyph, ‐ ‑ → the hyphen glyph, — (long dash) → the long line.
Every other character falls back to your app’s ordinary font.
`;
const css = `@font-face {
  font-family: "${NAME}";
  src: url("${PS}.woff2") format("woff2");
  font-display: swap;
}
.northern { font-family: "${NAME}"; }`;
const readme = `# ${NAME} — Nola Drift · version ${V}

*${info.description}*

The Northern dialect is the second written script of the Drift, beside the first Drift Glyph
Alphabet. Nola Drift wrote it by hand in marker; the glyphs here follow the strokes of that
writing, drawn cleanly so they stay readable at small sizes.
Read and write it in the Drift Decoder: https://noladrift.com/decoder/northern/

## What’s in this package

- \`${PS}.otf\` — OpenType. Best for Mac and design apps.
- \`${PS}.ttf\` — TrueType. Best for Windows and Office.
- \`${PS}.woff2\`, \`${PS}.woff\` — for websites only.
- \`${DOC}-Installation-Guide.pdf\`, \`${DOC}-Alphabet-Reference.pdf\`
- \`CHARACTER-MAP.md\`, \`${DOC}-Character-Map.csv\`
- \`LICENSE.txt\`

## Installing

**Windows:** extract the ZIP, right-click \`${PS}.ttf\` → Install.
**macOS:** double-click \`${PS}.otf\`, then choose Install in Font Book.
**iPhone and iPad:** use a font-installer app, or an app with its own font import. The font then
appears only in apps that support custom fonts.
**Android:** apps with their own font import can use the TTF.
Restart any app that was already open.

## Typing with it

Choose “${NAME}” and type as usual: A–Z and a–z (one glyph for both), 0–9 and \`. , ? ! ' - : ; "\`.
Four marks have no key: ${chars.filter((c) => !c.latin).map((c) => `${c.name} \`${token(c)}\` (${c.pua})`).join(', ')}. A long dash (—) draws the long line.
Copy the others from the Decoder, or insert them by code point.
Both Drift fonts can be installed together. Their glyphs have separate code points.

## Version

${V} · ${map.approved} · ${chars.length} characters (26 letters, 10 numbers, 9 punctuation marks, 4 marks without a letter).

${info.copyright}. ${info.license}
`;
const license = `${info.fullName}, version ${V}\n${info.copyright}.\n\n${info.license}\n\nThe glyphs are Nola Drift’s own hand-written letterforms.\n`;
writeFileSync(join(docs, `${DOC}-Character-Map.csv`), csv);
writeFileSync(join(docs, 'CHARACTER-MAP.md'), md);
writeFileSync(join(docs, 'README.md'), readme);

const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
@font-face{font-family:N;src:url("file://${join(exp, PS)}.otf")}
@font-face{font-family:Fell;src:url("file://${join(root, 'public/fonts/fell-roman.woff')}")}
@page{size:A4;margin:14mm 16mm}
body{font-family:Fell,Georgia,serif;color:#19141f;font-size:11pt;line-height:1.45;margin:0}
h1{font-weight:400;font-size:24pt;margin:0 0 1mm} h2{font-weight:400;font-size:13pt;margin:4mm 0 1.5mm;color:#6b2a5a;break-after:avoid}
.sub{color:#5b4a5e;margin:0 0 3mm} .mono{font-family:Menlo,Consolas,monospace;font-size:7pt;color:#5b4a5e}
ol{padding-left:5mm;margin:1mm 0} li{margin:.6mm 0} p{margin:1mm 0}
pre{font-family:Menlo,Consolas,monospace;font-size:8.5pt;background:#f2ece0;border:.3mm solid #c9b896;padding:3mm;margin:1mm 0}
.grid{display:grid;gap:1.6mm}
.cell{border:.3mm solid #b9a782;border-radius:1mm;padding:1mm;text-align:center;break-inside:avoid;background:#f6f0e2}
.cell .g{font-family:N;font-size:23pt;line-height:1.5;white-space:nowrap} .cell .l{font-size:11pt;line-height:1.2}
.line{font-family:N;font-size:22pt;line-height:1.6;margin:0} .foot{margin-top:3mm;font-size:9pt;color:#5b4a5e}
</style></head><body>${body}</body></html>`;
const cell = (c) => `<div class="cell"><div class="g"${c.latin ? '' : ' style="font-size:12pt;line-height:2.6"'}>${pua(c.pua)}</div><div class="l">${esc(c.latin ?? token(c))}</div><div class="mono">${esc(c.pua)}</div></div>`;
const grid = (cols, ...k) => `<div class="grid" style="grid-template-columns:repeat(${cols},1fr)">${chars.filter((c) => k.includes(c.kind)).map(cell).join('')}</div>`;
const sheet = page(`${NAME} — alphabet reference`, `<h1>The Northern Drift Glyph Dialect</h1><p class="sub">${NAME} — Nola Drift · version ${V}</p>
<h2>Letters</h2>${grid(9, 'letter')}<h2>Numbers</h2>${grid(10, 'number')}<h2>Punctuation, and marks without a letter</h2>${grid(9, 'punctuation', 'ceremonial')}
<h2>In use</h2><p class="line">NORTHERN DRIFT</p><p class="mono">NORTHERN DRIFT</p>
<p class="foot">One glyph serves both capital and small letter. Marks without a letter are written in braces in the Drift Decoder · noladrift.com/decoder/northern</p>`);
const guide = page(`${NAME} — installation guide`, `<h1>Installing ${NAME}</h1><p class="sub">Nola Drift · version ${V}</p><p class="line">WELCOME, READER.</p>
<p>Choose the font, type <b>A</b>, and the Northern glyph for A appears. Capital and small letters share one glyph.</p>
<h2>Windows</h2><ol><li>Download <span class="mono">${zipName}</span> and extract it (right-click → Extract All).</li><li>Right-click <span class="mono">${PS}.ttf</span> → Install.</li><li>Restart any app that was open, then choose “${NAME}”.</li></ol>
<h2>macOS</h2><ol><li>Double-click <span class="mono">${PS}.otf</span>.</li><li>Font Book opens. Choose Install.</li><li>Restart any app that was open.</li></ol>
<h2>iPhone and iPad</h2><p>Fonts are installed through a font-installer app, or an app with its own font import. They then appear only in apps that support custom fonts. To make and save glyph art with nothing to install, use the Message Laboratory at noladrift.com/decoder/northern.</p>
<h2>Android</h2><p>Apps with their own font import can use the TTF.</p>
<h2>Websites</h2><pre>${esc(css)}</pre>
<h2>Known limits</h2><p>Some web-based editors, such as Google Docs, cannot use installed fonts. Characters the dialect doesn’t hold (é, &amp;, @) appear in your app’s ordinary font.</p>
<p class="foot">${esc(info.copyright)}. ${esc(info.license)}</p>`);

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const pg = await browser.newPage({ viewport: { width: 1000, height: 1300 } }), tmp = join(here, '.tmp.html');
async function print(html, file) {
  writeFileSync(tmp, html); await pg.goto('file://' + tmp); await pg.evaluate(() => document.fonts.ready);
  if (!(await pg.evaluate(() => [...document.fonts].some((f) => f.family === 'N' && f.status === 'loaded')))) throw new Error('the font did not load for ' + file);
  await pg.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
}
await print(guide, join(docs, `${DOC}-Installation-Guide.pdf`));
await print(sheet, join(spec, `${DOC}-Alphabet-Reference.pdf`));
await pg.addStyleTag({ content: 'body{margin:30px;background:#efe6d2}' });
await pg.screenshot({ path: join(spec, 'specimen.png'), fullPage: true });
await browser.close(); rmSync(tmp);

const pack = [...['otf', 'ttf', 'woff2', 'woff'].map((e) => join(exp, `${PS}.${e}`)), join(docs, 'README.md'), join(docs, 'CHARACTER-MAP.md'), join(docs, `${DOC}-Character-Map.csv`), join(docs, `${DOC}-Installation-Guide.pdf`), join(spec, `${DOC}-Alphabet-Reference.pdf`)];
const zip = new JSZip(), dir = zip.folder(`${DOC}-v${V}`), base = (f) => f.split('/').pop();
for (const f of pack) dir.file(base(f), readFileSync(f));
dir.file('LICENSE.txt', license);
writeFileSync(join(exp, zipName), await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 }, date: new Date(map.approved + 'T12:00:00Z') }));
for (const f of [join(exp, zipName), ...pack.filter((f) => !/(\.md|\.woff)$/.test(f))]) copyFileSync(f, join(pub, base(f)));
copyFileSync(join(exp, `${PS}.woff2`), join(root, 'public/fonts/northern-drift-glyphs.woff2'));
console.log(`packaged ${NAME} v${V}: ${zipName}, PDFs, specimen; copied to public/downloads/northern-drift-glyphs/`);
