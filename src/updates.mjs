// ─────────────────────────────────────────────────────────────
// WHAT'S NEW IN THE DRIFT — the small strip on the threshold (/)
// and the full list at /updates/. Content lives in src/data/updates.mjs.
// ─────────────────────────────────────────────────────────────
import { esc, url, pageHero, pic } from './lib.mjs';
import { categories, sortedUpdates } from './data/updates.mjs';

const shortDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const cat = (u) => categories[u.category] || { label: u.category, glyph: '◇' };

// One update: date, category sigil, title, a line of text. The whole item is one link.
function item(u, { image = false, level = 3 } = {}) {
  const c = cat(u);
  return `<li class="wn-item wn-${esc(u.category)}">
  <a class="wn-link" href="${esc(url(u.url))}">
    ${image && u.image ? `<span class="wn-thumb">${pic({ src: u.image, alt: u.alt || '', w: 700, h: 700 })}</span>` : ''}
    <span class="wn-body">
      <span class="wn-meta mono"><span class="wn-glyph" aria-hidden="true">${c.glyph}</span> ${esc(c.label)} · <time datetime="${esc(u.date)}">${esc(shortDate(u.date))}</time></span>
      <h${level} class="wn-title">${esc(u.title)}</h${level}>
      <span class="wn-text">${esc(u.text)}</span>
    </span>
  </a>
</li>`;
}

// The threshold strip: the three newest, and a way to the rest.
export function whatsNew(n = 3) {
  const list = sortedUpdates();
  if (!list.length) return '';
  return `<section class="whatsnew" aria-labelledby="wn-h">
  <div class="wn-head">
    <h2 class="wn-h mono" id="wn-h">What’s new in the drift</h2>
    ${list.length > n ? `<a class="wn-all mono" href="${url('/updates/')}">explore all updates <span aria-hidden="true">→</span></a>` : ''}
  </div>
  <ol class="wn-list">${list.slice(0, n).map((u) => item(u)).join('')}</ol>
</section>`;
}

// /updates/ — every update, newest first.
export function updatesPage() {
  return {
    path: '/updates/',
    sources: ['src/data/updates.mjs', 'src/updates.mjs'],
    title: 'What’s New in the Drift',
    description: 'Recent additions across Nola Drift’s world: music, the Daily Drift, the Workshop, The Low Way and the FX Mic Hub.',
    body: `
${pageHero({ eyebrow: 'updates', title: 'What’s new in the drift', lede: 'Recent additions to the music, the writing, the Daily Drift and the workshop, newest first.' })}
<section class="band" aria-label="All updates">
  <ol class="wn-list wn-full">${sortedUpdates().map((u) => item(u, { image: true, level: 2 })).join('')}</ol>
</section>
<p class="band center"><a class="btn btn-ghost" href="${url('/')}">Back to the threshold</a></p>`,
  };
}
