// ─────────────────────────────────────────────────────────────
// WHAT'S NEW — templates. Like music-pages.mjs this needs only data, never files:
// the build also publishes it at /_admin/updates-render.mjs so the private admin can
// preview a new update with exactly these templates.
// ─────────────────────────────────────────────────────────────
import { esc, url, pic } from './render-core.mjs';
import { categories } from './data/update-categories.mjs';

const shortDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const cat = (u) => categories[u.category] || { label: u.category, glyph: '◇' };

// Newest first; on the same day, the order they are listed in.
export const sortUpdates = (list) =>
  list.map((u, i) => ({ u, i })).sort((a, b) => b.u.date.localeCompare(a.u.date) || a.i - b.i).map((x) => x.u);

// A longer announcement (one with `links`): its paragraphs (split on blank lines), its buttons,
// and on /updates/ its picture, if it has one.
function longItem(u, c, level, image) {
  return `<li class="wn-item wn-long wn-${esc(u.category)}">
  <div class="wn-box">
    <span class="wn-meta mono"><span class="wn-glyph" aria-hidden="true">${c.glyph}</span> ${esc(c.label)} · <time datetime="${esc(u.date)}">${esc(shortDate(u.date))}</time></span>
    <h${level} class="wn-title">${esc(u.title)}</h${level}>
    ${image && u.image ? `<span class="wn-plate">${pic({ src: u.image, alt: u.alt || '', w: 700, h: 700 })}</span>` : ''}
    <div class="wn-paras">${u.text.split(/\n\s*\n/).map((p) => `<p>${esc(p)}</p>`).join('')}</div>
    <p class="wn-btns">${u.links.map((l, i) => `<a class="btn${i ? ' btn-ghost' : ''}" href="${esc(url(l.url))}">${esc(l.label)}</a>`).join('')}</p>
  </div>
</li>`;
}

// One update: date, category sigil, title, a line of text. The whole item is one link.
export function updateItem(u, { image = false, level = 3 } = {}) {
  const c = cat(u);
  if (u.links?.length) return longItem(u, c, level, image);
  return `<li class="wn-item wn-${esc(u.category)}">
  <a class="wn-link" href="${esc(url(u.url))}"${u.category === 'journal' && u.about ? ` data-journal-from="whats-new" data-journal-id="${esc(u.about)}"` : ''}>
    ${image && u.image ? `<span class="wn-thumb">${pic({ src: u.image, alt: u.alt || '', w: 700, h: 700 })}</span>` : ''}
    <span class="wn-body">
      <span class="wn-meta mono"><span class="wn-glyph" aria-hidden="true">${c.glyph}</span> ${esc(c.label)} · <time datetime="${esc(u.date)}">${esc(shortDate(u.date))}</time></span>
      <h${level} class="wn-title">${esc(u.title)}</h${level}>
      <span class="wn-text">${esc(u.text)}</span>
    </span>
  </a>
</li>`;
}

// The threshold strip: the three newest, and a way to the rest. `list` is already sorted.
export function whatsNewSection(list, n = 3) {
  if (!list.length) return '';
  return `<section class="whatsnew" aria-labelledby="wn-h">
  <div class="wn-head">
    <h2 class="wn-h mono" id="wn-h">What’s new in the drift</h2>
    ${list.length > n ? `<a class="wn-all mono" href="${url('/updates/')}">explore all updates <span aria-hidden="true">→</span></a>` : ''}
  </div>
  <ol class="wn-list">${list.slice(0, n).map((u) => updateItem(u)).join('')}</ol>
</section>`;
}

// The full list on /updates/. `list` is already sorted.
export const updatesList = (list) => `<section class="band" aria-label="All updates">
  <ol class="wn-list wn-full">${list.map((u) => updateItem(u, { image: true, level: 2 })).join('')}</ol>
</section>`;
