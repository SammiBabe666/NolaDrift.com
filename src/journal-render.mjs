// ─────────────────────────────────────────────────────────────
// THE JOURNAL — templates. Like music-pages.mjs this needs only data, never files: the build
// also publishes it at /_admin/journal-render.mjs, so the Journal Manager can preview an entry
// with exactly these templates before it goes live. Keep it free of node: imports.
//
// The reading surface is a manuscript page: the parchment (public/images/journal/
// parchment-tile.*, made from Nola Drift's own parchment image), ink-coloured type, a
// blackletter title, ornaments from her sigils and glyphs. Styles: "The Journal" in site.css.
// ─────────────────────────────────────────────────────────────
import { esc, url, pic, glyph, glyphFor, glyphLine, sigil, fmtDate, film } from './render-core.mjs';

// The introduction at the top of /journal/ (one place to change it).
export const journalIntro = 'A personal collection of writings, observations, creative discoveries, reflections and records from the world of Nola Drift. Open the book anywhere: every page keeps its place.';

export const entryPath = (e) => `/journal/${e.slug}/`;

// The order of the book: oldest first, so entry I is the first page ever written.
export const sortJournal = (list) =>
  [...list].sort((a, b) => String(a.date).localeCompare(String(b.date)) || (a.number || 0) - (b.number || 0));

export function roman(n) {
  if (!(n > 0 && n < 4000)) return String(n);
  const t = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of t) while (n >= v) { out += s; n -= v; }
  return out;
}

// A small ornament between parts of the page: one of her sigils, flanked by fine rules.
const ornament = (seed, cls = '') => `<div class="j-orn${cls ? ' ' + cls : ''}" aria-hidden="true"><span class="j-orn-rule"></span>${sigil(['watcher', 'vessel', 'descent', 'radiant'][glyphFor(seed) % 4], 'sigil j-orn-sigil')}<span class="j-orn-rule"></span></div>`;

const dateTag = (iso) => `<time datetime="${esc(iso)}">${esc(fmtDate(iso))}</time>`;

const featured = (e, eager = false) => (e.image
  ? `<figure class="j-plate">${pic({ src: e.image, alt: e.imageAlt || '', w: 1200, h: 800, eager, sizes: '(min-width: 50rem) 40rem, 92vw' })}</figure>`
  : '');

const tagLine = (e) => {
  const bits = [e.category, ...(e.tags || [])].filter(Boolean);
  return bits.length ? `<p class="j-tags mono"><span class="vh">Filed under: </span>${bits.map((t) => `<span>${esc(t)}</span>`).join('<span aria-hidden="true"> · </span>')}</p>` : '';
};

// Her writing, with each video where she placed it.
const writing = (e) => String(e.content || '').replace(/<hr data-film="([a-z0-9-]+)">/g, (_, n) => { const v = (e.videos || []).find((x) => x.src === '/video/journal/' + n); return v ? film(v, 'j-film', `A video in “${e.title}”`) : ''; });

// One entry, as its own manuscript page. `list` is every entry on the site, in book order.
export function journalEntryBody(e, list) {
  const i = list.findIndex((x) => x.id === e.id);
  const pos = i >= 0 ? i + 1 : list.length + 1;
  const total = Math.max(list.length, pos);
  const prev = i > 0 ? list[i - 1] : null;
  const next = i >= 0 && i < list.length - 1 ? list[i + 1] : null;
  return `<article class="parchment manuscript j-entry" aria-labelledby="j-title" data-journal-entry="${esc(e.id)}">
  <header class="j-head">
    <p class="j-pos mono">Entry ${roman(pos)} <span class="j-of">of ${roman(total)}</span> <span aria-hidden="true">·</span> ${dateTag(e.date)}</p>
    <h1 id="j-title" class="j-title">${esc(e.title)}</h1>
    ${e.subtitle ? `<p class="j-sub">${esc(e.subtitle)}</p>` : ''}
    ${ornament(e.id)}
  </header>
  ${featured(e, true)}
  <div class="j-text">
${writing(e)}
  </div>
  <footer class="j-end">
    ${ornament(e.id + ':end', 'j-orn-end')}
    ${tagLine(e)}
    <p class="j-id mono">${esc(e.id)}</p>
  </footer>
</article>
<nav class="band j-pager" aria-label="Turn the page">
  <ul>
    <li class="j-prev">${prev ? `<a href="${url(entryPath(prev))}" rel="prev"><span class="mono">← previous entry</span><span class="j-pager-t">${esc(prev.title)}</span></a>` : '<span class="mono dim">the first page</span>'}</li>
    <li class="j-home"><a href="${url('/journal/')}"><span class="mono">return to</span><span class="j-pager-t">The Journal</span></a></li>
    <li class="j-next">${next ? `<a href="${url(entryPath(next))}" rel="next"><span class="mono">next entry →</span><span class="j-pager-t">${esc(next.title)}</span></a>` : '<span class="mono dim">the newest page</span>'}</li>
  </ul>
</nav>`;
}

// The latest entry, on a loose page at the top of /journal/.
export const journalLatest = (e, list) => {
  const pos = list.findIndex((x) => x.id === e.id) + 1;
  return `<section class="band j-latest-band" aria-labelledby="j-latest-h">
  <article class="parchment j-latest">
    <p class="j-pos mono"><span id="j-latest-h">The newest page</span> <span aria-hidden="true">·</span> Entry ${roman(pos)} <span aria-hidden="true">·</span> ${dateTag(e.date)}</p>
    <h2 class="j-latest-title"><a href="${url(entryPath(e))}" data-journal-from="journal-latest" data-journal-id="${esc(e.id)}">${esc(e.title)}</a></h2>
    ${e.subtitle ? `<p class="j-sub">${esc(e.subtitle)}</p>` : ''}
    ${e.summary ? `<p class="j-latest-sum">${esc(e.summary)}</p>` : ''}
    <p class="j-open"><a class="j-open-link" href="${url(entryPath(e))}" data-journal-from="journal-latest" data-journal-id="${esc(e.id)}" aria-label="Open the entry ${esc(e.title)}">Open this entry <span aria-hidden="true">→</span></a></p>
  </article>
</section>`;
};

// The contents: every entry on the site, in book order, each a link to its page.
export const journalContents = (list) => `<section class="band j-contents-band" aria-labelledby="j-contents-h">
  <div class="parchment manuscript j-contents">
    <h2 id="j-contents-h" class="j-contents-h">Contents</h2>
    ${ornament('contents')}
    ${list.length ? `<ol class="j-toc">${list.map((e, i) => `<li class="j-toc-item">
      <a class="j-toc-link" href="${url(entryPath(e))}" data-journal-from="journal-contents" data-journal-id="${esc(e.id)}">
        <span class="j-toc-n mono" aria-hidden="true">${roman(i + 1)}</span>
        <span class="j-toc-t">${esc(e.title)}${e.subtitle ? `<span class="j-toc-sub">${esc(e.subtitle)}</span>` : ''}</span>
        <span class="j-toc-dots" aria-hidden="true"></span>
        <span class="j-toc-d mono">${dateTag(e.date)}</span>
      </a>
      ${e.summary ? `<p class="j-toc-sum">${esc(e.summary)}</p>` : ''}
    </li>`).join('\n')}</ol>` : '<p class="j-blank">The first pages are still blank. When something is written here, it will appear on this page first.</p>'}
  </div>
</section>`;

// The whole of /journal/ below its cover: the newest page, then the contents.
export const journalIndexBody = (list) => `${list.length ? journalLatest(list[list.length - 1], list) : ''}
${journalContents(list)}`;

// The cover of /journal/: her notebook, the title and the introduction.
export const journalCover = (intro = journalIntro) => `<section class="j-cover" aria-labelledby="j-cover-h">
  <figure class="j-notebook">${pic({ src: '/images/journal/notebook-lg', alt: 'A small sage-green notebook with an elastic band and two ribbon bookmarks, held up in one hand', w: 1200, h: 1600, eager: true, sizes: '(min-width: 50rem) 20rem, 70vw' })}</figure>
  <div class="j-cover-text">
    <p class="eyebrow mono">${glyph(glyphFor('the journal'), 'glyph eyebrow-glyph')}a living book</p>
    <h1 id="j-cover-h" class="j-cover-title">The Journal</h1>
    <p class="lede">${esc(intro)}</p>
    ${glyphLine('/journal/', 7, 'glyph-line hero-glyphs')}
  </div>
</section>`;
