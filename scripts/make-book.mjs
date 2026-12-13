// Make The Low Way book: public/downloads/the-low-way.pdf and .epub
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

const titlePage = `<section class="titlepage"><p class="t">${TITLE}</p><p class="mot">${SUB}</p><p class="by">${BY}</p></section>`;
const tocItem = (c, href) => `${c.id === 'part-9' ? '<li class="toc-group">The Expanded Philosophy · Three Foundations</li>' : c.id === 'part-16' ? '<li class="toc-group">The Written Language</li>' : ''}<li><a href="${href(c)}"><span class="r">${c.label.replace('Part ', '')}</span>${c.title}</a></li>`;
const tocList = (href) => `<ol class="toc-list">${chapters.map((c) => tocItem(c, href)).join('')}</ol>`;
const colophon = `<section class="colophon"><p>${TITLE}</p><p>${BY.replace('a living', 'A living')}.</p><p>© ${YEAR} Nola Drift · noladrift.com</p><p>Parts IX–XV, the three foundations, expand the original philosophy; Parts I–VIII are unchanged. Part XVI gives The Low Way its written language, the Drift Glyph Alphabet.</p><p>The Low Way is a philosophy to be practiced, questioned, refined, and lived. Share it freely; keep the words intact.</p><p>Set in IM Fell and Grenze Gotisch (SIL Open Font License).</p></section>`;

// ── PDF (A5 book) ──────────────────────────────────────────
for (const f of ['grenze-gotisch.woff', 'fell-roman.woff', 'fell-italic.woff', 'fell-sc.woff']) copyFileSync(join(root, 'public/fonts', f), join(work, 'fonts', f));
copyFileSync(join(root, 'book/book.css'), join(work, 'book.css'));
copyFileSync(join(root, 'public/images/nola-crown.jpg'), join(work, 'cover.jpg'));

const printCss = `
@page { size: A5; margin: 17mm 15mm 19mm; @bottom-center { content: counter(page); font-family: "IM Fell", Georgia, serif; font-size: 9pt; color: #777; } }
@page cover { margin: 0; @bottom-center { content: none; } }
@page front { @bottom-center { content: none; } }
body { font-size: 10.5pt; color: #1b1820; }
.cover { page: cover; width: 148mm; height: 210mm; background: #09080c; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #e9e6ef; text-align: center; }
.cover img { width: 112mm; height: 112mm; object-fit: cover; }
.cover .t { color: #f1eef6; font-size: 34pt; margin: 8mm 0 2mm; }
.cover .mot { color: #b3a6c9; }
.cover .cover-by { margin-top: 6mm; font-family: "IM Fell SC", Georgia, serif; letter-spacing: .2em; font-size: 11pt; color: #e9e6ef; }
.titlepage, .contents, .colophon { page: front; }
.titlepage, .contents, .chapter, .colophon { break-before: page; }
.contents h2 { margin-top: 0; }
.chapter > section:first-child .plabel { margin-top: 0; }
a { color: inherit; text-decoration: none; }
.vow { break-before: page; padding-top: 18mm; }
.plabel { break-after: avoid; }
.pull:last-child { break-before: avoid; }
.chap h3, .marks li, .foundations .tenet { break-inside: avoid; }
.toc-list .toc-group { margin-top: 1em; }`;
const pdfHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${TITLE} — Nola Drift</title><link rel="stylesheet" href="book.css"><style>${printCss}</style></head><body>
<section class="cover"><img src="cover.jpg" alt=""><p class="t">${TITLE}</p><p class="mot">${SUB}</p><p class="cover-by">by ${AUTHOR}</p></section>
${titlePage}
<section class="contents"><h2>Contents</h2>${tocList((c) => '#' + c.id)}</section>
${chapters.map((c) => `<div class="chapter" id="${c.id}">${c.html}</div>`).join('\n')}
${colophon}
</body></html>`;
writeFileSync(join(work, 'book.html'), pdfHtml);

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage();
await page.goto(pathToFileURL(join(work, 'book.html')).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: join(out, 'the-low-way.pdf'), preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
await browser.close();

// Credit the author in the PDF's own details (what readers show as Author).
{
  const file = join(out, 'the-low-way.pdf');
  const pdf = await PDFDocument.load(readFileSync(file));
  pdf.setTitle(`${TITLE} — ${SUB}`);
  pdf.setAuthor(AUTHOR);
  pdf.setSubject(`${TITLE}: ${BY}.`);
  pdf.setKeywords(['The Low Way', 'Nola Drift', 'philosophy', 'the oath of the low way', 'ethics', 'epistemology', 'social philosophy', 'the declaration of becoming']);
  pdf.setCreator(AUTHOR);
  pdf.setProducer(`${AUTHOR} · noladrift.com`);
  pdf.setLanguage('en');
  writeFileSync(file, await pdf.save());
}

// ── EPUB 3 ─────────────────────────────────────────────────
const zip = new JSZip();
zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
zip.file('META-INF/container.xml', `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`);
const doc = (title, inner, extra = '') => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en"><head><meta charset="UTF-8"/><title>${title}</title><link rel="stylesheet" type="text/css" href="book.css"/>${extra}</head><body>${xhtml(inner)}</body></html>`;
const files = [
  { id: 'cover', href: 'cover.xhtml', html: doc(TITLE, `<section epub:type="cover" style="text-align:center"><img src="cover.jpg" alt="${TITLE} — the Nola Drift wordmark over a veiled, crowned figure" style="max-width:100%;max-height:90vh"/><p style="text-align:center;letter-spacing:.2em">by ${AUTHOR}</p></section>`) },
  { id: 'title', href: 'title.xhtml', html: doc(TITLE, titlePage) },
  ...chapters.map((c) => ({ id: c.id, href: `${c.id}.xhtml`, html: doc(`${c.label} · ${c.title}`, c.html) })),
  { id: 'colophon', href: 'colophon.xhtml', html: doc('Colophon', colophon) },
];
const nav = doc('Contents', `<nav epub:type="toc" id="toc"><h2>Contents</h2><ol class="toc-list">${chapters.map((c) => `<li><a href="${c.id}.xhtml"><span class="r">${c.label.replace('Part ', '')}</span>${c.title}</a></li>`).join('')}</ol></nav>
<nav epub:type="landmarks" hidden=""><ol><li><a epub:type="cover" href="cover.xhtml">Cover</a></li><li><a epub:type="bodymatter" href="part-1.xhtml">The Low Way</a></li></ol></nav>`);
for (const f of files) zip.file(`OEBPS/${f.href}`, f.html);
zip.file('OEBPS/nav.xhtml', nav);
zip.file('OEBPS/book.css', readFileSync(join(root, 'book/book.css')));
zip.file('OEBPS/cover.jpg', readFileSync(join(root, 'public/images/nola-crown.jpg')));
const fonts = ['grenze-gotisch.woff', 'fell-roman.woff', 'fell-italic.woff', 'fell-sc.woff'];
for (const f of fonts) zip.file(`OEBPS/fonts/${f}`, readFileSync(join(root, 'public/fonts', f)));
const modified = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
zip.file('OEBPS/content.opf', `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="en">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="uid">https://noladrift.com/the-low-way/</dc:identifier>
<dc:title>${TITLE}</dc:title>
<dc:creator id="author">${AUTHOR}</dc:creator>
<meta refines="#author" property="role" scheme="marc:relators">aut</meta>
<meta refines="#author" property="file-as">Drift, Nola</meta>
<dc:publisher>${AUTHOR}</dc:publisher>
<dc:language>en</dc:language>
<dc:description>${SUB} ${BY}.</dc:description>
<dc:rights>© ${YEAR} Nola Drift</dc:rights>
<meta property="dcterms:modified">${modified}</meta>
<meta name="cover" content="cover-image"/>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="css" href="book.css" media-type="text/css"/>
<item id="cover-image" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>
${fonts.map((f, i) => `<item id="font${i}" href="fonts/${f}" media-type="font/woff"/>`).join('\n')}
${files.map((f) => `<item id="${f.id}" href="${f.href}" media-type="application/xhtml+xml"${/<svg/.test(f.html) ? ' properties="svg"' : ''}/>`).join('\n')}
</manifest>
<spine>
<itemref idref="cover" linear="no"/>
<itemref idref="title"/>
<itemref idref="nav"/>
${chapters.map((c) => `<itemref idref="${c.id}"/>`).join('\n')}
<itemref idref="colophon"/>
</spine>
</package>`);
const epub = await zip.generateAsync({ type: 'nodebuffer', mimeType: 'application/epub+zip', compression: 'DEFLATE' });
writeFileSync(join(out, 'the-low-way.epub'), epub);

console.log(`book: ${chapters.length} parts → public/downloads/the-low-way.pdf + the-low-way.epub`);
