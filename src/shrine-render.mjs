// ─────────────────────────────────────────────────────────────
// THE SHRINE OF THE OLD ONES — templates. Like journal-render.mjs this needs only data, never
// files: the build also publishes it at /_admin/shrine-render.mjs, so the Prayer Manager can
// preview a prayer with exactly these templates before it goes live. Keep it free of node: imports.
//
// The altar at the top is Nola Drift's own photograph (public/images/shrine/altar.*), shown whole.
// Prayers are read on the Journal's parchment. Styles: "The Shrine of the Old Ones" in site.css.
// The downloadable prayer cards are drawn by public/js/shrine-card.js.
// ─────────────────────────────────────────────────────────────
import { esc, url, pic, glyph, glyphFor, glyphLine, sigil, fmtDate, audioPlayer } from './render-core.mjs';

export const shrineTitle = 'The Shrine of the Old Ones';
// Her own words (from the announcement that opened the room).
export const shrineIntro = 'A place for prayers, invocations, offerings, and reflections dedicated to the ancient figures who have become part of my creative and spiritual journey.';
export const altar = {
  src: '/images/shrine/altar', w: 2000, h: 1500,
  alt: 'Nola Drift’s altar: a round pewter tray holding a dark polished stone skull before a raised white hand with an eye in its palm, ringed by black rune stones, small pewter figures, carved stone mushrooms and figures, bound twig pencils, roots, wood and a folded paper packet',
};

export const prayerPath = (p) => `/shrine/${p.slug}/`;
export const altOfPrayer = (p) => p.alt || `A photograph accompanying “${p.title}”`;
const SMALL = 800;
const small = (p) => (p.width <= SMALL ? { w: p.width, h: p.height } : { w: SMALL, h: Math.round((p.height * SMALL) / p.width) });
const clock = (s) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
const dateTag = (iso) => `<time datetime="${esc(iso)}">${esc(fmtDate(iso))}</time>`;
const ornament = (name, cls = '') => `<div class="j-orn${cls ? ' ' + cls : ''}" aria-hidden="true"><span class="j-orn-rule"></span>${sigil(name, 'sigil j-orn-sigil')}<span class="j-orn-rule"></span></div>`;
const names = (p) => (p.deities?.length ? `<ul class="sh-names" aria-label="Addressed to">${p.deities.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : '');

// The prayer itself: her verses and lines exactly. A name it calls on is inked in red where it
// opens a verse ("Inanna, …"), as a scribe would have done.
const lines = (t) => t.split('\n').map((l) => esc(l)).join('<br>');
export function prayerText(p) {
  return String(p.text || '').trim().split(/\n\s*\n/).map((v) => {
    const who = (p.deities || []).find((d) => v.startsWith(d + ','));
    const rows = v.split('\n').map((l, i) => (who && !i ? `<span class="sh-name">${esc(who)}</span>${esc(l.slice(who.length))}` : esc(l)));
    return rows.length > 1 ? `<p class="sh-verse">${rows.map((r) => `<span class="sh-line">${r}</span>`).join('\n')}</p>` : `<p>${rows[0]}</p>`;
  }).join('\n');
}

// Its recording, in the site's own player (for listening only, like the music).
const recording = (p) => (p.audio
  ? `<div class="sh-audio">${audioPlayer({ title: 'The Shrine of the Old Ones', cover: p.image ? p.image : '/images/shrine/altar-sq', tracks: [{ n: 1, title: p.title, audio: p.audio, time: p.seconds ? clock(p.seconds) : '' }] }, { compact: true }).replace(/<noscript>[\s\S]*?<\/noscript>/, '<noscript><p class="np-noscript mono">Turn on JavaScript to hear this prayer.</p></noscript>')}</div>`
  : '');
const picture = (p, eager) => (p.image
  ? `<figure class="j-plate sh-plate" style="--r:${(p.width / p.height).toFixed(4)}">${pic({ src: p.image, alt: altOfPrayer(p), w: p.width, h: p.height, eager })}</figure>`
  : '');
// Shown by shrine-card.js (it draws the card, so without it there is nothing to press).
const cardButton = (p, words = 'Download the prayer card', cls = '') => `<button type="button" class="btn sh-dl${cls ? ' ' + cls : ''}" data-prayer-card="${esc(p.id)}" hidden>${words}<span class="vh">: ${esc(p.title)}</span></button>`;

// One prayer on its parchment. `level`: its heading (h1 on its own page, h2 in the room).
export function prayerSheet(p, { level = 1, mark = 'vessel', eager = false, more = '' } = {}) {
  return `<article class="parchment manuscript j-entry sh-prayer" aria-labelledby="sh-${esc(p.id.toLowerCase())}" data-prayer="${esc(p.id)}">
  <header class="j-head">
    <p class="j-pos mono">${p.founding ? 'The founding prayer <span aria-hidden="true">·</span> ' : ''}${dateTag(p.date)}</p>
    <h${level} id="sh-${esc(p.id.toLowerCase())}" class="j-title sh-title">${esc(p.title)}</h${level}>
    ${p.subtitle ? `<p class="j-sub">${esc(p.subtitle)}</p>` : ''}
    ${p.dedication ? `<p class="sh-ded">${esc(p.dedication)}</p>` : ''}
    ${ornament(mark)}
    ${names(p)}
  </header>
  ${picture(p, eager)}
  ${p.intro ? `<div class="sh-intro">${p.intro.split(/\n\s*\n/).map((x) => `<p>${lines(x)}</p>`).join('')}</div>` : ''}
  ${recording(p)}
  <div class="j-text sh-text">
${prayerText(p)}
${p.closing ? `<p class="sh-closing">${lines(p.closing)}</p>` : ''}
  </div>
  <footer class="j-end">
    ${ornament('watcher', 'j-orn-end')}
    <p class="sh-acts">${cardButton(p)}${more}</p>
  </footer>
</article>`;
}

// A prayer in the collection.
const opening = (p) => { const v = String(p.text || '').trim().split(/\n\s*\n/)[0].replace(/\s+/g, ' '); return v.length > 150 ? v.slice(0, 146).replace(/[\s,;:—–-]+\S*$/, '') + '…' : v; };
const prayerCard = (p) => {
  const s = p.image ? small(p) : null;
  return `<li class="sh-card" id="${esc(p.id.toLowerCase())}">
  ${s ? `<a class="sh-card-pic" href="${url(prayerPath(p))}" tabindex="-1" aria-hidden="true">${pic({ src: p.width > SMALL ? p.image + '-sm' : p.image, alt: '', w: s.w, h: s.h })}</a>` : `<span class="sh-card-seal" aria-hidden="true">${sigil(['radiant', 'descent', 'vessel', 'watcher'][Number(p.id.slice(5)) % 4], 'sigil')}</span>`}
  <div class="sh-card-body">
    <p class="mono sh-card-meta">${p.founding ? 'the founding prayer · ' : ''}${dateTag(p.date)}${p.audio ? ' · with a recording' : ''}</p>
    <h3 class="sh-card-t"><a href="${url(prayerPath(p))}">${esc(p.title)}</a></h3>
    ${p.deities?.length ? `<p class="sh-card-names">${p.deities.map(esc).join(' · ')}</p>` : ''}
    <p class="sh-card-open">${esc(opening(p))}</p>
    <p class="sh-card-acts"><a class="text-link" href="${url(prayerPath(p))}">Open the prayer <span aria-hidden="true">→</span><span class="vh"> ${esc(p.title)}</span></a>${cardButton(p, 'Download card', 'btn-ghost')}</p>
  </div>
</li>`;
};

// The altar and the name of the room.
export const shrineHead = () => `<section class="sh-head" aria-labelledby="sh-h">
  <figure class="sh-altar">${pic({ src: altar.src, alt: altar.alt, w: altar.w, h: altar.h, eager: true })}</figure>
  <p class="eyebrow mono">${glyph(glyphFor('the shrine'), 'glyph eyebrow-glyph')}a quiet room</p>
  <h1 id="sh-h" class="sh-h">${esc(shrineTitle)}</h1>
  <p class="lede">${esc(shrineIntro)}</p>
  ${glyphLine('/shrine/', 7, 'glyph-line hero-glyphs')}
</section>`;

// Everything in the room below the altar: the founding prayer in full, then the collection.
export function shrineBody(list) {
  const first = list.find((p) => p.founding) || list[0];
  return `${first ? prayerSheet(first, { level: 2, mark: 'radiant' }) : ''}
<section class="band sh-collection" aria-labelledby="sh-all-h">
  <p class="eyebrow mono">${glyph(glyphFor('the prayers'), 'glyph eyebrow-glyph')}invocations, offerings, reflections</p>
  <h2 id="sh-all-h" class="sh-all-h">The Prayers</h2>
  ${list.length ? `<ol class="sh-cards">${list.map(prayerCard).join('\n')}</ol>` : '<p class="j-blank">The first prayer has not been spoken yet.</p>'}
</section>`;
}

// A prayer's own page. `list`: every prayer on the site, in order.
export function prayerBody(p, list) {
  const i = list.findIndex((x) => x.id === p.id), prev = i > 0 ? list[i - 1] : null, next = i >= 0 ? list[i + 1] : null;
  return `${prayerSheet(p, { eager: true, mark: p.founding ? 'radiant' : 'vessel' })}
<nav class="band j-pager" aria-label="More prayers">
  <ul>
    <li class="j-prev">${prev ? `<a href="${url(prayerPath(prev))}" rel="prev"><span class="mono">← previous prayer</span><span class="j-pager-t">${esc(prev.title)}</span></a>` : '<span class="mono dim">the first prayer</span>'}</li>
    <li class="j-home"><a href="${url('/shrine/')}"><span class="mono">return to</span><span class="j-pager-t">The Shrine</span></a></li>
    <li class="j-next">${next ? `<a href="${url(prayerPath(next))}" rel="next"><span class="mono">next prayer →</span><span class="j-pager-t">${esc(next.title)}</span></a>` : '<span class="mono dim">the newest prayer</span>'}</li>
  </ul>
</nav>`;
}
