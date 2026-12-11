// ─────────────────────────────────────────────────────────────
// THE NOLA DRIFT FIELD GUIDE — /field-guide/
//
// The words come from src/content/field-guide/MASTER-MANUSCRIPT.md, synced from the
// master repository (scripts/sync-field-guide.mjs). Nothing here changes them: this
// file only lays them out and adds the website's own extras (contents, pictures,
// cross-links, downloads), each marked data-web so `npm test` can check that the
// remaining text is the manuscript, word for word.
// ─────────────────────────────────────────────────────────────

import { readFileSync, statSync } from 'node:fs';
import { parseManuscript } from './field-guide/manuscript.mjs';
import { renderChapter, renderTitleBlock, contents, titleCase } from './field-guide/render.mjs';
import { env, esc, url, abs, ext, pic } from './lib.mjs';

const dir = new URL('./content/field-guide/', import.meta.url);
const read = (f) => readFileSync(new URL(f, dir), 'utf8');
export const fieldGuide = {
  book: parseManuscript(read('MASTER-MANUSCRIPT.md')),
  links: JSON.parse(read('cross-links.json')).links,
  art: JSON.parse(read('art.json')),
  sizes: JSON.parse(read('image-sizes.json')),
  edition: JSON.parse(read('edition.json')),
};

// The manuscript sometimes steps down two heading levels at once (chapter VIII goes from
// the chapter title straight to "####"). Screen readers navigate by heading level, so the
// page closes those gaps: a heading is never more than one level below the one before it.
// Only the tag changes; the class (and so the look) and the words stay as written.
const evenHeadings = (html) => {
  let prev = 1;
  const open = [];
  return html.replace(/<(\/?)h([1-6])\b/g, (m, close, n) => {
    if (close) return `</h${open.pop()}`;
    const level = Math.min(+n, prev + 1);
    open.push(level); prev = level;
    return `<h${level}`;
  });
};

const kb = (p) => { try { const n = statSync(new URL('../public' + p, import.meta.url)).size; return n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`; } catch { return ''; } };
export const FG_FILES = {
  pdf: '/downloads/Nola-Drift-Field-Guide.pdf',
  epub: '/downloads/Nola-Drift-Field-Guide.epub',
};

// A picture from the master's art list, at web size.
const fgPic = (p, { eager = false, cls = '' } = {}) => {
  const name = p.file.replace(/\.jpg$/, '');
  const [w, h] = fieldGuide.sizes[name];
  return pic({ src: `/images/field-guide/${name}`, alt: p.alt, w, h, eager, cls: `${cls}${p.pixelated ? ' pixelated' : ''}`.trim(), sizes: '(min-width: 64rem) 40rem, 100vw' });
};

// The artist's pictures, by file name, for use elsewhere on the site (same alt text as the guide).
export const artPic = (file, opts = {}) => {
  const all = [fieldGuide.art.cover, ...Object.values(fieldGuide.art.chapters).flatMap((a) => [a.book, ...(a.more || [])])];
  const p = file === 'cover-wordmark' ? { ...fieldGuide.art.cover, file: 'cover-wordmark.jpg' } : all.find((x) => x.file === file + '.jpg');
  if (!p) throw new Error(`no picture ${file} in art.json`);
  return fgPic(p, opts);
};

// "Elsewhere in the drift": the registry's links for one section, or for the end of a chapter.
const seeAlso = (chapter, anchor) => {
  const ls = fieldGuide.links.filter((l) => l.kind === 'see' && l.chapter === chapter && (l.anchor || null) === anchor);
  if (!ls.length) return '';
  return `<aside class="fg-see${anchor ? '' : ' fg-see-chapter'}" data-web aria-label="Elsewhere in the drift"><p class="fg-see-h mono">${anchor ? 'elsewhere in the drift' : 'from this chapter, elsewhere in the drift'}</p><ul>${ls
    .map((l) => `<li>${/^https?:/.test(l.href) ? ext(l.href, esc(l.label) + ' ↗') : `<a href="${url(l.href)}">${esc(l.label)} →</a>`}<span>${esc(l.why)}</span></li>`)
    .join('')}</ul></aside>`;
};
const phrase = (chapter, text) =>
  fieldGuide.links.filter((l) => l.kind === 'phrase' && l.chapter === chapter && text.includes(l.phrase)).map((l) => ({ ...l, href: /^https?:/.test(l.href) ? l.href : url(l.href) }));

const chapterArt = (id) => {
  const a = fieldGuide.art.chapters[id];
  if (!a) return '';
  const more = a.more || [];
  return `<div class="fg-plates${more.length ? ' fg-plates-many' : ''}" data-web>${[a.book, ...more].map((p, i) => `<figure class="fg-plate${i ? ' fg-plate-more' : ''}">${fgPic(p)}</figure>`).join('')}</div>`;
};

const toc = () => {
  const items = contents(fieldGuide.book);
  return `<nav class="fg-toc" id="fg-contents" aria-label="Field Guide chapters" data-web>
  <details class="fg-toc-d" open>
    <summary><span class="mono">contents</span><span class="fg-toc-hint mono" aria-hidden="true">10 chapters</span></summary>
    <ol>${items.map((c) => `<li><a href="#${c.id}"><span class="fg-toc-r">${c.roman || '·'}</span><span>${esc(titleCase(c.title))}</span></a></li>`).join('')}</ol>
    <p class="fg-toc-foot"><a href="#fg-top">↑ the beginning</a> <a href="#download">↓ download</a></p>
  </details>
</nav>`;
};

const downloads = (id = 'download') => `<section class="fg-download" id="${id}" aria-labelledby="${id}-h" data-web>
  <div class="fg-dl-card">
    <p class="mono fg-dl-kicker">publication</p>
    <h2 id="${id}-h">Download the Field Guide</h2>
    <p class="fg-dl-name">The Nola Drift Field Guide</p>
    <p class="fg-dl-line">A living reference to the philosophy, symbolism, and creative world of Nola Drift.</p>
    <p class="mono fg-dl-avail">available in: pdf · epub · edition ${esc(fieldGuide.edition.version)}</p>
    <ul class="fg-dl-links">
      <li><a class="fg-dl" href="${url(FG_FILES.pdf)}" type="application/pdf" download><span class="fg-dl-fmt">PDF</span><span class="fg-dl-meta">to read on any screen or print · A5 · ${kb(FG_FILES.pdf)}</span></a></li>
      <li><a class="fg-dl" href="${url(FG_FILES.epub)}" type="application/epub+zip" download><span class="fg-dl-fmt">EPUB</span><span class="fg-dl-meta">for Apple Books and e-readers · reflowable · ${kb(FG_FILES.epub)}</span></a></li>
    </ul>
  </div>
</section>`;

export function fieldGuidePage() {
  const b = fieldGuide.book;
  return {
    path: '/field-guide/',
    sources: ['src/content/field-guide', 'src/field-guide.mjs', 'src/field-guide'],
    title: 'The Nola Drift Field Guide',
    crumb: 'The Field Guide',
    description: 'The Nola Drift Field Guide: a field manual for the curious, the wandering, and those who hear something in the static. The Low Way, the Static Oracle, the Coven, the Altar, the symbols and the language of the Drift. Free as PDF and EPUB.',
    image: '/images/field-guide/share.jpg',
    imageAlt: fieldGuide.art.cover.alt,
    ogType: 'book',
    bodyClass: 'fg-body',
    jsonld: [{
      '@context': 'https://schema.org',
      '@type': 'Book',
      name: 'The Nola Drift Field Guide',
      alternativeHeadline: b.subtitle,
      author: { '@type': 'Person', name: 'Nola Drift', url: abs('/artist/') },
      bookEdition: fieldGuide.edition.version,
      inLanguage: 'en',
      image: abs('/images/field-guide/share.jpg'),
      url: abs('/field-guide/'),
      workExample: [
        { '@type': 'Book', bookFormat: 'https://schema.org/EBook', encodingFormat: 'application/pdf', url: abs(FG_FILES.pdf), name: 'The Nola Drift Field Guide (PDF)' },
        { '@type': 'Book', bookFormat: 'https://schema.org/EBook', encodingFormat: 'application/epub+zip', url: abs(FG_FILES.epub), name: 'The Nola Drift Field Guide (EPUB)' },
      ],
    }],
    body: `<div class="progress" aria-hidden="true"></div>
<div class="fg-page" id="fg-top">
  <article class="fg-text" aria-labelledby="fg-title-h">
    <div class="fg-hero">
      <figure class="fg-cover" data-web>${fgPic({ ...fieldGuide.art.cover, file: 'cover-wordmark.jpg' }, { eager: true })}</figure>
      ${renderTitleBlock(b).replace('<h1 class="fg-title">', '<h1 class="fg-title" id="fg-title-h">')}
      <p class="fg-hero-dl" data-web><a href="#download">Download the PDF or EPUB ↓</a></p>
    </div>
    <div class="fg-layout">
      ${toc()}
      <div class="fg-chapters">
        ${evenHeadings(b.chapters.map((c) => renderChapter(c, { web: { phrase, seeAlso }, headingLevel: 2, art: chapterArt(c.id) }) + `<p class="fg-back" data-web><a href="#fg-top">↑ back to the beginning</a> · <a href="#fg-contents">contents</a></p>`).join('\n'))}
      </div>
    </div>
  </article>
  ${downloads()}
</div>`,
  };
}
