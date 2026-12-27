// ─────────────────────────────────────────────────────────────
// THE ALTAR — templates for the gear collection on /altar/. Like shrine-render.mjs this needs only
// data, never files: the build also publishes it at /_admin/altar-render.mjs, so the Gear & Altar Manager
// can preview a piece with exactly these templates. Keep it free of node: imports.
//
// Photographs are always shown whole. Pressed, they open larger (public/js/altar.js; without it, the
// link leads to the large JPG). Styles: "The Altar: the gear collection" in site.css.
// ─────────────────────────────────────────────────────────────
import { esc, url, ext, moth, sigil } from './render-core.mjs';

const SMALL = 800;
// A model name (FM-1, EP-2350) never breaks at its dash.
const name = (t) => esc(t).replace(/[^\s-]{1,14}-[^\s]{1,14}/g, (w) => `<span class="nb">${w}</span>`);
const paras = (t) => String(t || '').trim().split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${p.split('\n').map((l) => esc(l)).join('<br>')}</p>`).join('');
const altOf = (g, p, i) => p.alt || p.caption || `${g.title}${i ? `, photograph ${i + 1}` : ''}`;
const smallOf = (p) => (p.width <= SMALL ? { w: p.width, h: p.height } : { w: SMALL, h: Math.round((p.height * SMALL) / p.width) });

function photo(g, p, i) {
  const s = smallOf(p), big = p.width > SMALL;
  const set = (x) => (big ? `${url(p.image + '-sm' + x)} ${s.w}w, ` : '') + `${url(p.image + x)} ${p.width}w`;
  const sizes = i ? '9rem' : '(min-width: 72rem) 36rem, (min-width: 52rem) 50vw, 92vw';
  return `<a class="inst-open" href="${url(p.image + '.jpg')}" data-webp="${url(p.image + '.webp')}" data-w="${p.width}" data-h="${p.height}"${p.caption ? ` data-caption="${esc(p.caption)}"` : ''}><picture><source type="image/webp" srcset="${set('.webp')}" sizes="${sizes}"><img src="${url(p.image + (big ? '-sm' : '') + '.jpg')}" srcset="${set('.jpg')}" sizes="${sizes}" alt="${esc(altOf(g, p, i))}" width="${s.w}" height="${s.h}" loading="lazy" decoding="async"></picture><span class="vh"> (open larger)</span></a>`;
}
function photos(g) {
  const [first, ...more] = g.images || [];
  if (!first) return `<div class="inst-photo"><div class="inst-ph" role="img" aria-label="Photograph of the ${esc(g.title)} coming soon">${moth('moth')}<span class="mono">photograph to come</span></div></div>`;
  return `<div class="inst-photos">
    <figure class="inst-photo" style="--r:${(first.width / first.height).toFixed(4)}">${photo(g, first, 0)}${first.caption ? `<figcaption>${esc(first.caption)}</figcaption>` : ''}</figure>
    ${more.length ? `<ul class="inst-more" aria-label="More photographs of the ${esc(g.title)}">${more.map((p, i) => `<li>${photo(g, p, i + 1)}</li>`).join('')}</ul>` : ''}
  </div>`;
}

const link = (label, to) => (/^https?:/.test(to) ? ext(to, `${esc(label)} ↗`, 'text-link') : `<a class="text-link" href="${url(to)}">${esc(label)} →</a>`);
const quoted = (t) => `“${esc(String(t).replace(/^[“"]|[”"]$/g, ''))}”`;

// What folds away: the firmware and the particulars.
function particulars(g) {
  const rows = [
    ['Firmware', [g.firmware, g.firmwareVersion].filter(Boolean).join(' ')],
    ['Developer', g.developer],
    ...String(g.specs || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const m = l.match(/^([^:]{1,40}):\s+(.+)$/); return m ? [m[1], m[2]] : ['', l]; }),
    ['License', g.license],
  ].filter(([, v]) => v);
  if (!rows.length) return '';
  return `<details class="inst-tech"><summary><span class="mono">the machine’s particulars</span><span class="vh">: ${esc(g.title)}</span></summary>
      <dl>${rows.map(([k, v]) => `<div${k ? '' : ' class="is-line"'}>${k ? `<dt>${esc(k)}</dt>` : '<dt class="vh">Also</dt>'}<dd>${esc(v)}</dd></div>`).join('')}</dl></details>`;
}

export function gearCard(g, n) {
  const list = (g.passages || []).filter((p) => p.label), plain = (g.passages || []).filter((p) => !p.label);
  const links = [[g.docsUrl, 'Firmware resource'], [g.website, 'Website'], [g.makerUrl, 'From the maker'], ...(g.links || []).map((l) => [l.url, l.label])].filter(([u]) => u);
  return `<article class="instrument${g.featured ? ' is-featured' : ''}" id="${esc(g.slug)}" data-gear="${esc(g.id)}">
  ${photos(g)}
  <div class="inst-body">
    ${g.featured ? `<p class="mono inst-feat">${sigil('radiant', 'sigil')}at the heart of the altar</p>` : ''}
    <p class="mono inst-no">${String(n + 1).padStart(2, '0')} · ${esc(g.kind || g.category)}</p>
    <h3>${name(g.title)}</h3>
    ${g.subtitle ? `<p class="inst-sub">${esc(g.subtitle)}</p>` : ''}
    ${g.maker ? `<p class="mono inst-maker">${esc(g.maker)}</p>` : ''}
    ${g.tagline ? `<p class="inst-tag">${quoted(g.tagline)}</p>` : ''}
    ${g.description ? `<div class="inst-text">${paras(g.description)}</div>` : ''}
    ${list.length ? `<dl class="inst-dl">${list.map((p) => `<div><dt>${esc(p.label)}</dt><dd>${esc(p.text)}</dd></div>`).join('')}</dl>` : ''}
    ${plain.map((p) => `<p class="small">${esc(p.text)}</p>`).join('')}
    ${g.notes ? `<blockquote class="her-words">${/\n/.test(g.notes) ? paras(g.notes) : esc(g.notes)}</blockquote>` : ''}
    ${particulars(g)}
    ${links.length ? `<p class="inst-links">${links.map(([u, l]) => link(l, u)).join('')}</p>` : ''}
  </div>
</article>`;
}

// The whole collection, with a quiet index once there is enough to get lost in.
export function gearSection(list) {
  const index = list.length > 5 ? `<nav class="inst-index" aria-label="Everything on the altar"><ul>${list.map((g) => `<li><a href="#${esc(g.slug)}">${name(g.title)}</a></li>`).join('')}</ul></nav>` : '';
  return `<section class="band altar-list" aria-labelledby="inst-h"><h2 id="inst-h" class="vh">The instruments</h2>${index}${list.length ? list.map(gearCard).join('\n') : '<p class="center dim">The altar is being laid. Come back soon.</p>'}</section>`;
}
