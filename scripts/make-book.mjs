// Make The Low Way books: the Parallel Manuscript and the Drift Glyph Edition as PDF, the English
// Edition as PDF and EPUB (names in src/data/low-way-edition.mjs), plus the-low-way.pdf/.epub (= English).
//
// The book is built from the same text as the website:
//   src/content/the-low-way.html  (Parts I–VII)
//   src/data/oath.mjs             (Part VIII · The Oath)
//   src/content/the-low-way-expansion.html  (Parts IX–XV · the three foundations)
//   src/content/the-low-way-written-language.html + alphabet/  (Part XVI · the written language)
// Re-run after changing either:  npm install && npm run book
// (Needs the dev dependencies jszip and playwright: `npx playwright install chromium` once.)

import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import JSZip from 'jszip';
import { chromium } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import { oathSection, expansionSection } from '../src/pages.mjs';
import { writtenLanguageSection } from '../src/low-way-language.mjs';
import { pair, sealedOath, twoScriptsNote, unsupportedIn, editionDate } from '../src/low-way-manuscript.mjs';
import { edition, editions } from '../src/data/low-way-edition.mjs';

const root = new URL('..', import.meta.url).pathname;
const out = join(root, 'public/downloads');
const work = join(root, 'book/.build');
mkdirSync(out, { recursive: true });
mkdirSync(join(work, 'fonts'), { recursive: true });

const YEAR = new Date().getFullYear();
const TITLE = 'The Low Way';
const SUB = 'Darkness. Beauty. Grace. Becoming.';
const BY = 'a living philosophy by Nola Drift';
const AUTHOR = 'Nola Drift';

// ── Collect the parts ───────────────────────────────────────
const fragment = readFileSync(join(root, 'src/content/the-low-way.html'), 'utf8');
const body = fragment.slice(fragment.indexOf('</header>') + '</header>'.length); // drop the web header & web contents
const sections = [...(body + oathSection() + expansionSection() + writtenLanguageSection('https://noladrift.com/')).matchAll(/<section[\s\S]*?<\/section>/g)].map((m) => m[0]);
const xhtml = (s) => s.replace(/<br\s*>/g, '<br/>').replace(/<(img|source|hr)((?:[^>"]|"[^"]*")*?)\s*\/?>/g, '<$1$2/>');

// Group into chapters: Part I … Part VII, Part VIII (oath + tenets + vow) as one chapter, then Parts IX … XV.
const label = (s) => (s.match(/<span class="plabel">([^<]+)<\/span>/) || [])[1] || '';
const heading = (s) => ((s.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1] || '').replace(/<[^>]+>/g, '');
const chapters = [];
for (const s of sections) {
  const l = label(s);
  if (/^Part VIII · (ii|iii)/.test(l)) chapters[chapters.length - 1].html += '\n<span class="orn">✦ ✦ ✦</span>\n' + s;
  else chapters.push({ label: l.replace(/ · .*/, ''), title: /foundational declaration/i.test(l) ? 'The Foundational Declaration' : heading(s), html: s });
}
if (chapters.length !== 16) throw new Error(`expected 16 parts, found ${chapters.length}`);
chapters.forEach((c, i) => (c.id = `part-${i + 1}`));


// ── The three editions ─────────────────────────────────────
// english: the words as written. parallel: every passage paired with its Drift Glyph twin.
// glyph: the whole text set in Drift Glyphs. Parallel and glyph close with the Oath, sealed.
const unsupported = unsupportedIn(sections.join(''));
const closeHtml = (img) => sealedOath(img);
const EDS = {
  english: { ...editions.english, sub: SUB, css: '', size: 'A5', w: '148mm', h: '210mm' },
  parallel: { ...editions.parallel, sub: edition.subtitle, css: 'parallel-edition', size: 'A4', w: '210mm', h: '297mm' },
  glyph: { ...editions.glyph, sub: 'The Drift Glyph Edition', css: 'glyph-edition', size: 'A5', w: '148mm', h: '210mm' },
};
const edLine = `Edition ${edition.number} · ${editionDate()}`;
const chaptersFor = (k) => {
  const list = chapters.map((c) => ({ ...c, html: k === 'parallel' ? pair(c.html) : c.html }));
  if (k !== 'english') list.push({ id: 'oath-sealed', label: '✦', title: 'The Oath, Sealed', html: null });
  return list;
};
const legend = '<p class="legend" aria-hidden="true"><span>English</span><span>Drift Glyphs</span></p>';
const titleFor = (k, e) => `<section class="titlepage"><p class="t">${TITLE}</p><p class="mot">${k === 'english' ? SUB : esc(e.sub)}</p>${k !== 'english' ? `<p class="ts-line">${esc(edition.line)}</p>` : ''}<p class="by">By ${esc(edition.by)}</p><p class="by">${edLine}</p></section>`;
const tocFor = (list, href, groups = true) => `<ol class="toc-list">${list.map((c) => `${!groups ? '' : c.id === 'part-9' ? '<li class="toc-group">The Expanded Philosophy · Three Foundations</li>' : c.id === 'part-16' ? '<li class="toc-group">The Written Language</li>' : ''}<li><a href="${href(c)}"><span class="r">${c.label.replace('Part ', '')}</span>${c.title}</a></li>`).join('')}</ol>`;
const colophonFor = (k, e) => `<section class="colophon"><p>${TITLE} · ${esc(e.name)}</p><p>${BY.replace('a living', 'A living')}.</p><p>${edLine} · © ${YEAR} Nola Drift · noladrift.com</p><p>Parts IX–XV, the three foundations, expand the original philosophy; Parts I–VIII are unchanged. Part XVI gives The Low Way its written language, the Drift Glyph Alphabet.</p>${k !== 'english' ? `<p>The Drift Glyph text is the English text, character for character, set in the Drift Glyphs typeface (Drift Glyphs — Nola Drift), which draws each letter as its approved glyph. The long dash is written with the pause mark. The separating dot (·) in labels has no glyph and is set in the ordinary type.</p>` : ''}<p>The Low Way is a philosophy to be practiced, questioned, refined, and lived. Share it freely; keep the words intact.</p><p>Set in IM Fell and Grenze Gotisch (SIL Open Font License)${k !== 'english' ? ' and Drift Glyphs' : ''}.</p></section>`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

for (const f of ['grenze-gotisch.woff', 'fell-roman.woff', 'fell-italic.woff', 'fell-sc.woff']) copyFileSync(join(root, 'public/fonts', f), join(work, 'fonts', f));
const fontInfo = JSON.parse(readFileSync(join(root, 'font/source/fontinfo.json'), 'utf8'));
copyFileSync(join(root, 'font/exports', `v${fontInfo.version}`, 'DriftGlyphs-Regular.ttf'), join(work, 'fonts', 'DriftGlyphs-Regular.ttf'));
copyFileSync(join(root, 'book/book.css'), join(work, 'book.css'));
copyFileSync(join(root, 'public/images/nola-crown.jpg'), join(work, 'cover.jpg'));
copyFileSync(join(root, 'public/images/nola-drift-blackletter.png'), join(work, 'wordmark.png'));

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const report = { edition: edition.number, date: edition.date, unsupported, files: {} };
for (const [k, e] of Object.entries(EDS)) {
  const list = chaptersFor(k);
  const body = (c, imgPath) => c.html === null ? (k === 'parallel' ? pair(closeHtml(imgPath)) : closeHtml(imgPath)) : c.html;
  // ── PDF ──
  const printCss = `
@page { size: ${e.size}; margin: ${k === 'parallel' ? '18mm 16mm 20mm' : '17mm 15mm 19mm'}; @bottom-center { content: counter(page); font-family: "IM Fell", Georgia, serif; font-size: 9pt; color: #777; } }
@page cover { margin: 0; @bottom-center { content: none; } }
@page front { @bottom-center { content: none; } }
body { font-size: ${k === 'parallel' ? '10pt' : '10.5pt'}; color: #1b1820; }
${k !== 'english' ? '@page { background: #f3ead7; } html { background: #f3ead7; } .chapter .pg { color: #1e1525; } .titlepage, .contents, .colophon, .front-note { color: #1b1820; }' : ''}
.cover { page: cover; width: ${e.w}; height: ${e.h}; background: #09080c; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #e9e6ef; text-align: center; }
.cover img { width: ${k === 'parallel' ? '150mm' : '112mm'}; height: ${k === 'parallel' ? '150mm' : '112mm'}; object-fit: cover; }
.cover .t { color: #f1eef6; font-size: 34pt; margin: 8mm 0 2mm; }
.cover .mot { color: #b3a6c9; } .cover .ts-line { color: #c8589a; font-family: "IM Fell SC", Georgia, serif; letter-spacing: .08em; }
.cover .cover-by { margin-top: 6mm; font-family: "IM Fell SC", Georgia, serif; letter-spacing: .2em; font-size: 11pt; color: #e9e6ef; }
.cover .cover-ed { margin-top: 2mm; font-size: 9pt; color: #9c98a8; }
.titlepage, .contents, .colophon { page: front; }
.titlepage, .contents, .chapter, .colophon, .front-note { break-before: page; }
.contents h2 { margin-top: 0; }
.chapter > section:first-child .plabel { margin-top: 0; }
a { color: inherit; text-decoration: none; }
.vow { break-before: page; padding-top: 18mm; }
.plabel, h2, h3, h4, dt, .num { break-after: avoid; }
[data-pair], .pull, .marks li, .foundations .tenet, .wl-cell, .seal-sign { break-inside: avoid; }
.pull:last-child { break-before: avoid; }
.toc-list .toc-group { margin-top: 1em; }
${k === 'parallel' ? `.parallel-edition [data-pair] { display: grid; grid-template-columns: 1fr 1fr; column-gap: 8mm; }
.parallel-edition li[data-pair] { display: list-item; }
.parallel-edition li[data-pair] > .pe, .parallel-edition li[data-pair] > .pg { display: inline-block; vertical-align: top; width: 47%; }
.parallel-edition li[data-pair] > .pg { margin-left: 5%; }
.parallel-edition [data-pair] > .pg { margin-top: 0; }
.parallel-edition :is(td, th, dt, dd)[data-pair] { display: block; }
.chapter { background: linear-gradient(90deg, transparent calc(50% - .2mm), rgba(200,88,154,.25) calc(50% - .2mm), rgba(200,88,154,.25) calc(50% + .2mm), transparent calc(50% + .2mm)); }
.chapter .orn { font-size: 0; } .chapter .orn::after { content: "\\E02D  \\E02F  \\E02E"; font-family: "Drift Glyphs"; font-size: 15pt; color: #8a3a6a; letter-spacing: .5em; }` : ''}
${k === 'glyph' ? `.chapter .orn { font-size: 0; } .chapter .orn::after { content: "\\E02D  \\E02F  \\E02E"; font-family: "Drift Glyphs"; font-size: 15pt; color: #8a3a6a; letter-spacing: .5em; }` : ''}`;
  const pdfHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${TITLE} — ${esc(e.name)}</title><link rel="stylesheet" href="book.css"><style>${printCss}</style></head><body class="${e.css}">
<section class="cover"><img src="cover.jpg" alt=""><p class="t">${TITLE}</p><p class="mot">${esc(k === 'english' ? SUB : e.sub)}</p>${k !== 'english' ? `<p class="ts-line">${esc(edition.line)}</p>` : ''}<p class="cover-by">by ${AUTHOR}</p><p class="cover-ed">${edLine}</p></section>
${titleFor(k, e)}
<section class="contents"><h2>Contents</h2>${tocFor(list, (c) => '#' + c.id)}</section>
${k !== 'english' ? `<div class="front-note">${twoScriptsNote('https://noladrift.com/')}</div>` : ''}
${list.map((c) => `<div class="chapter" id="${c.id}">${k === 'parallel' ? legend : ''}${body(c, (n) => (n === 'wordmark' ? 'wordmark.png' : ''))}</div>`).join('\n')}
${colophonFor(k, e)}
</body></html>`;
  writeFileSync(join(work, `book-${k}.html`), pdfHtml);
  const page = await browser.newPage();
  await page.goto(pathToFileURL(join(work, `book-${k}.html`)).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  if (k !== 'english' && !(await page.evaluate(() => document.fonts.check('12pt "Drift Glyphs"', 'A')))) throw new Error('Drift Glyphs did not load for the ' + k + ' PDF');
  const pdfPath = join(out, e.pdf);
  await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
  await page.close();
  const pdf = await PDFDocument.load(readFileSync(pdfPath));
  pdf.setTitle(`${TITLE} — ${e.name} (edition ${edition.number})`);
  pdf.setAuthor(AUTHOR);
  pdf.setSubject(`${TITLE}: ${BY}. ${k !== 'english' ? edition.line + ' ' : ''}${edLine}.`);
  pdf.setKeywords(['The Low Way', 'Nola Drift', 'philosophy', 'the oath of the low way', 'ethics', 'epistemology', 'social philosophy', 'Drift Glyphs', edition.subtitle, `edition ${edition.number}`]);
  pdf.setCreator(AUTHOR);
  pdf.setProducer(`${AUTHOR} · noladrift.com`);
  pdf.setLanguage('en');
  writeFileSync(pdfPath, await pdf.save());

  // ── EPUB 3 (only editions that have one: see src/data/low-way-edition.mjs) ──
  if (!e.epub) { report.files[k] = { pdf: e.pdf, epub: null, parts: list.length }; continue; }
  const zip = new JSZip();
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  // Apple Books shows a book's own fonts only when the book asks for them (otherwise the glyph
  // passages fall back to ordinary letters and the text looks doubled)
  zip.file('META-INF/com.apple.ibooks.display-options.xml', `<?xml version="1.0" encoding="UTF-8"?>
<display_options><platform name="*"><option name="specified-fonts">true</option></platform></display_options>`);
  zip.file('META-INF/container.xml', `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`);
  const doc = (title, inner) => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en"><head><meta charset="UTF-8"/><title>${title}</title><link rel="stylesheet" type="text/css" href="book.css"/></head><body class="${e.css}">${xhtml(inner)}</body></html>`;
  const files = [
    { id: 'cover', href: 'cover.xhtml', html: doc(TITLE, `<section epub:type="cover" style="text-align:center"><img src="cover.jpg" alt="${TITLE} — the Nola Drift wordmark over a veiled, crowned figure" style="max-width:100%;max-height:90vh"/><p style="text-align:center;letter-spacing:.2em">by ${AUTHOR}</p></section>`) },
    { id: 'title', href: 'title.xhtml', html: doc(TITLE, titleFor(k, e)) },
    ...(k !== 'english' ? [{ id: 'note', href: 'note.xhtml', html: doc('Two written forms', twoScriptsNote('https://noladrift.com/')) }] : []),
    ...list.map((c) => ({ id: c.id, href: `${c.id}.xhtml`, html: doc(`${c.label} · ${c.title}`, `<div class="chapter">${k === 'parallel' ? legend : ''}${body(c, (n) => (n === 'wordmark' ? 'wordmark.png' : ''))}</div>`) })),
    { id: 'colophon', href: 'colophon.xhtml', html: doc('Colophon', colophonFor(k, e)) },
  ];
  const nav = doc('Contents', `<nav epub:type="toc" id="toc"><h2>Contents</h2>${tocFor(list, (c) => `${c.id}.xhtml`, false)}</nav>
<nav epub:type="landmarks" hidden=""><ol><li><a epub:type="cover" href="cover.xhtml">Cover</a></li><li><a epub:type="bodymatter" href="part-1.xhtml">The Low Way</a></li></ol></nav>`);
  for (const f of files) zip.file(`OEBPS/${f.href}`, f.html);
  zip.file('OEBPS/nav.xhtml', nav);
  zip.file('OEBPS/book.css', readFileSync(join(work, 'book.css')));
  zip.file('OEBPS/cover.jpg', readFileSync(join(work, 'cover.jpg')));
  zip.file('OEBPS/wordmark.png', readFileSync(join(work, 'wordmark.png')));
  const fonts = [['grenze-gotisch.woff', 'font/woff'], ['fell-roman.woff', 'font/woff'], ['fell-italic.woff', 'font/woff'], ['fell-sc.woff', 'font/woff'], ['DriftGlyphs-Regular.ttf', 'font/ttf']];
  for (const [f] of fonts) zip.file(`OEBPS/fonts/${f}`, readFileSync(join(work, 'fonts', f)));
  const modified = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  zip.file('OEBPS/content.opf', `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="en" prefix="ibooks: http://vocabulary.itunes.apple.com/rdf/ibooks/vocabulary-extensions-1.0/">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="uid">https://noladrift.com/the-low-way/#${k}-edition-${edition.number}</dc:identifier>
<dc:title id="t">${TITLE}</dc:title>
<dc:title id="s">${esc(e.name)}</dc:title>
<meta refines="#t" property="title-type">main</meta>
<meta refines="#s" property="title-type">subtitle</meta>
<dc:creator id="author">${AUTHOR}</dc:creator>
<meta refines="#author" property="role" scheme="marc:relators">aut</meta>
<meta refines="#author" property="file-as">Drift, Nola</meta>
<dc:publisher>${AUTHOR}</dc:publisher>
<dc:language>en</dc:language>
<dc:date>${edition.date}</dc:date>
<dc:description>${esc(k === 'english' ? SUB : edition.line)} ${BY}. ${edLine}.</dc:description>
<dc:rights>© ${YEAR} Nola Drift</dc:rights>
<meta property="belongs-to-collection" id="c">The Low Way</meta>
<meta refines="#c" property="collection-type">set</meta>
<meta property="schema:version">${edition.number}</meta>
<meta property="schema:accessMode">textual</meta>
${k !== 'english' ? '<meta property="schema:accessMode">visual</meta>' : ''}
<meta property="schema:accessModeSufficient">textual</meta>
<meta property="schema:accessibilityFeature">structuralNavigation</meta>
<meta property="schema:accessibilityFeature">tableOfContents</meta>
<meta property="schema:accessibilityFeature">readingOrder</meta>
<meta property="schema:accessibilityFeature">alternativeText</meta>
<meta property="schema:accessibilityHazard">none</meta>
<meta property="schema:accessibilitySummary">${k === 'parallel' ? 'Each passage appears in English and then in the Drift Glyph Alphabet. The glyph passages are the same English text set in a decorative typeface and are hidden from assistive technology, so the English is read once.' : k === 'glyph' ? 'The whole text is set in the Drift Glyph Alphabet, a decorative typeface; underneath, it is the English text, so assistive technology reads it in English.' : 'The full English text with headings and a table of contents.'}</meta>
<meta property="ibooks:specified-fonts">true</meta>
<meta property="dcterms:modified">${modified}</meta>
<meta name="cover" content="cover-image"/>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="css" href="book.css" media-type="text/css"/>
<item id="cover-image" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>
<item id="wordmark" href="wordmark.png" media-type="image/png"/>
${fonts.map(([f, t], i) => `<item id="font${i}" href="fonts/${f}" media-type="${t}"/>`).join('\n')}
${files.map((f) => `<item id="${f.id}" href="${f.href}" media-type="application/xhtml+xml"${/<svg/.test(f.html) ? ' properties="svg"' : ''}/>`).join('\n')}
</manifest>
<spine>
<itemref idref="cover" linear="no"/>
<itemref idref="title"/>
<itemref idref="nav"/>
${files.filter((f) => !['cover', 'title'].includes(f.id)).map((f) => `<itemref idref="${f.id}"/>`).join('\n')}
</spine>
</package>`);
  const epub = await zip.generateAsync({ type: 'nodebuffer', mimeType: 'application/epub+zip', compression: 'DEFLATE' });
  writeFileSync(join(out, e.epub), epub);
  report.files[k] = { pdf: e.pdf, epub: e.epub, parts: list.length };
}
await browser.close();
// the long-standing addresses keep working: they are the English edition
copyFileSync(join(out, editions.english.pdf), join(out, 'the-low-way.pdf'));
copyFileSync(join(out, editions.english.epub), join(out, 'the-low-way.epub'));
writeFileSync(join(root, 'book/.build/report.json'), JSON.stringify(report, null, 1));
console.log(`books: edition ${edition.number} · ${Object.entries(EDS).map(([k, e]) => k + (e.epub ? ' PDF+EPUB' : ' PDF')).join(', ')} → public/downloads/ · no glyph for: ${unsupported.join(' ') || 'nothing'}`);
