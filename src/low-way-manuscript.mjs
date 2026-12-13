// ─────────────────────────────────────────────────────────────
// THE LOW WAY — THE PARALLEL MANUSCRIPT: the shared manuscript structure.
// One source of words (the four content files, see src/data/low-way-edition.mjs), made into one
// list of parts here, and rendered by the website (src/pages.mjs → lowWay) and by the PDF and
// EPUB generator (scripts/make-book.mjs). Nothing is retyped anywhere.
//
// How the Drift Glyph column is made: it is the very same text, character for character, set in
// the Drift Glyphs font, which draws each letter as its approved glyph (alphabet/mapping.json →
// font). So the glyph passage can never drift from the English, copying a PDF's glyph column
// gives back the English, and screen readers are kept to the English column (aria-hidden).
// ─────────────────────────────────────────────────────────────

import { readFileSync } from 'node:fs';
import { oath } from './data/oath.mjs';
import { edition } from './data/low-way-edition.mjs';
import { script } from './drift.mjs';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const editionDate = () => new Date(edition.date + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

// Leaf blocks (no block inside) get an English twin and a glyph twin.
const LEAF = ['p', 'h2', 'h3', 'h4', 'dt', 'dd', 'td', 'th', 'li', 'figcaption'];
const BLOCK = /<\/?(?:p|h[1-6]|li|ol|ul|dl|dt|dd|table|thead|tbody|tr|td|th|section|article|div|figure|header|nav|blockquote|svg)\b/;
const twin = (inner) => `<span class="pe">${inner}</span><span class="pg" aria-hidden="true">${inner.replace(/\sid="[^"]*"/g, '')}</span>`;

// Turn a part's HTML into paired passages: every heading, paragraph, list item and cell holds
// <span class="pe">English</span><span class="pg">the same text, in glyphs</span>.
// Glyphs that are already pictures (the Part XVI chart and examples) and ornaments are left alone.
export function pair(html) {
  const keep = [];
  html = html.replace(/<figure class="wl-chart"[\s\S]*?<\/figure>|<p class="wl-ex">[\s\S]*?<\/p>|<span class="orn"[^>]*>[\s\S]*?<\/span>|<div class="seal-sign"[\s\S]*?<\/div>/g, (m) => `\u0000${keep.push(m) - 1}\u0000`);
  for (const tag of LEAF) {
    html = html.replace(new RegExp(`<${tag}((?:\\s[^>]*)?)>([\\s\\S]*?)</${tag}>`, 'g'), (m, attrs, inner) =>
      BLOCK.test(inner) || !inner.replace(/<[^>]+>/g, '').trim() || /data-pair/.test(attrs) ? m : `<${tag}${attrs} data-pair="">${twin(inner)}</${tag}>`);
  }
  html = html.replace(/<span class="(plabel|num)">([^<]*)<\/span>/g, (m, c, inner) => `<span class="${c}" data-pair="">${twin(inner)}</span>`);
  return html.replace(/\u0000(\d+)\u0000/g, (m, i) => keep[+i]);
}

// Characters in the manuscript the Drift Glyphs font does not draw (label separators such as ·),
// for the build report. The long dash is drawn with the pause mark, as approved.
export function unsupportedIn(html) {
  const text = html.replace(/<span class="orn"[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ');
  return script.encode(text).unsupported;
}

// The close of the manuscript: the Oath, sealed with her signature and the Watcher.
// `img(name)` gives the path or URL of an image: 'wordmark' (black blackletter PNG) or 'watcher' (SVG).
export function sealedOath(img) {
  const o = oath;
  const watcher = readFileSync(new URL('../public/images/sigils/watcher.svg', import.meta.url), 'utf8')
    .replace(/<title>[\s\S]*?<\/title>/, '').replace('<svg ', '<svg class="seal-sigil" aria-hidden="true" ').replace('fill="#000"', 'fill="currentColor"');
  const spans = (a) => a.map((x) => `<span>${esc(x)}</span>`).join(' ');
  return `<section class="part oath-sealed" id="oath-sealed" aria-labelledby="h-oath-sealed">
<span class="plabel">The close · the oath, sealed</span>
<h2 id="h-oath-sealed">${esc(o.title)}</h2>
<p class="sub">${esc(o.subtitle)}</p>
${o.oath.map((p) => `<p>${esc(p)}</p>`).join('\n')}
<p class="final">${esc(o.walk)}</p>
${o.walkLines.map((l) => `<p class="walk-line">${esc(l)}</p>`).join('\n')}
<p class="beat">${esc(o.remember)}</p>
${o.lessons.map((l) => `<p class="lesson">${esc(l)}</p>`).join('\n')}
<div class="seal-sign"><img class="seal-wordmark" src="${img('wordmark')}" alt="Nola Drift" width="900" height="564"/>${watcher}<p class="seal-by">${esc(edition.by)}</p><p class="seal-ed">${esc(edition.title)} · ${esc(edition.subtitle)} · edition ${esc(edition.number)} · ${esc(editionDate())}</p></div>
</section>`;
}

// A short note on the two writing systems, opening the parallel and glyph editions.
export function twoScriptsNote(base = '/') {
  return `<section class="two-scripts" id="two-scripts" aria-labelledby="h-two-scripts">
<p class="ts-line">${esc(edition.line)}</p>
<h2 id="h-two-scripts" class="vh-print">Two written forms</h2>
<p>The Low Way is written here twice. On the left, in English, exactly as Nola Drift wrote it. On the right, the same words, letter for letter, in the written language of the Drift: the Drift Glyph Alphabet, drawn by her hand in ink. The glyph text is not a new translation; it is the English, carried in another script. Read either, or both together. How the alphabet works is in Part XVI, and the <a href="${base}decoder/">Drift Decoder</a> holds every glyph.</p>
</section>`;
}
