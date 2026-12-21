// ─────────────────────────────────────────────────────────────
// RENDER CORE — the small template helpers that need nothing but data:
// escaping, links, pictures, headings, the audio player, release cards.
// lib.mjs re-exports all of it, so pages import from lib.mjs as before.
//
// It has no file-system access on purpose: the build also publishes it at
// /_admin/render-core.mjs so the private music admin can preview a release in the
// browser with exactly the site's own templates. Keep it that way: no node: imports.
// ─────────────────────────────────────────────────────────────

import { site } from './data/site.mjs';
import { linkLabels } from './data/link-labels.mjs';
import { SIGILS } from './sigils.mjs';
import { GLYPH_COUNT } from './glyphs.mjs';

// Set by build.mjs from the environment (and by the music admin's preview in the browser).
export const env = {
  base: '/', // '/' on noladrift.com, '/NolaDrift.com/' on a github.io preview
  siteUrl: site.domain,
  // Cache-busting hash of a file in public/ (the ?v= on sprite links). lib.mjs sets the real one;
  // the admin preview reads the same values from /_admin/render-env.json.
  ver: () => '1',
  gtm: 'GTM-NVW5WT8J', // Google Tag Manager container already used on noladrift.com. Set to null to remove.
};

export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Root-relative URL that respects the base path. External URLs pass through.
export const url = (p = '/') => (/^[a-z]+:/i.test(p) ? p : env.base + String(p).replace(/^\//, ''));
export const abs = (p = '/') => (/^[a-z]+:/i.test(p) ? p : env.siteUrl.replace(/\/$/, '') + url(p));

export const ext = (href, text, cls = '') =>
  `<a href="${esc(href)}"${cls ? ` class="${cls}"` : ''} rel="noopener" target="_blank">${text}<span class="vh"> (opens in a new tab)</span></a>`;

export const fmtDate = (iso) =>
  /^\d{4}$/.test(iso) ? iso
  : /^\d{4}-\d{2}$/.test(iso) ? new Date(iso + '-01T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', timeZone: 'UTC' })
  : new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

// ── Icons & motifs (original artwork) ────────────────────────
export const moth = (cls = 'moth') => `<svg class="${cls}" viewBox="0 0 120 80" aria-hidden="true" focusable="false"><use href="#moth"/></svg>`;

// The sigils: her four hand-drawn marks (src/sigils.mjs), drawn in currentColor from one
// shared sprite file. Always decorative: aria-hidden, never the only way to say something.
export const sigil = (name, cls = 'sigil') => {
  const g = SIGILS[name];
  if (!g) throw new Error(`Unknown sigil "${name}"`);
  return `<svg class="${cls} sigil-${name}" viewBox="${g.viewBox}" aria-hidden="true" focusable="false"><use href="${url('/images/sigils/sigils.svg')}?v=${env.ver('/images/sigils/sigils.svg')}#sigil-${name}"/></svg>`;
};
export const SIGIL_NAMES = Object.keys(SIGILS);
// The same page always gets the same sigil (picked from its address), so it feels placed.
export const sigilFor = (path = '/') => SIGIL_NAMES[[...path].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % SIGIL_NAMES.length];

// The glyphs: her hand-drawn script (src/glyphs.mjs), the third motif. Drawn in currentColor
// from one shared sprite file; always decorative (aria-hidden), they spell nothing.
const GLYPH_SPRITE = '/images/glyphs/glyphs.svg';
export const glyph = (n, cls = 'glyph', style = '') => {
  const i = ((Math.round(n) - 1) % GLYPH_COUNT + GLYPH_COUNT) % GLYPH_COUNT + 1;
  return `<svg class="${cls}" viewBox="0 0 100 100"${style ? ` style="${style}"` : ''} aria-hidden="true" focusable="false"><use href="${url(GLYPH_SPRITE)}?v=${env.ver(GLYPH_SPRITE)}#glyph-${String(i).padStart(2, '0')}"/></svg>`;
};
// A steady random sequence from a word (a page address), so each page always gets the
// same glyphs in the same places: placed, not shuffled on every visit.
export const seeded = (seed = '') => {
  let a = [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 0x9e3779b9);
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
export const glyphFor = (word = '') => Math.floor(seeded('one' + word)() * GLYPH_COUNT) + 1;
export const pickGlyphs = (rnd, count) => { const pool = Array.from({ length: GLYPH_COUNT }, (_, i) => i + 1); return Array.from({ length: count }, () => pool.splice(Math.floor(rnd() * pool.length), 1)[0]); };
// An inscription: a short line of glyphs, like a line of her script (no glyph repeats).
export const glyphLine = (seed, count = 7, cls = 'glyph-line') =>
  `<div class="${cls}" aria-hidden="true">${pickGlyphs(seeded('line' + seed), count).map((n) => glyph(n, 'glyph')).join('')}</div>`;

export const heading = ({ eyebrow, title, lede, level = 2, id, cls = '' }) =>
  `<header class="sec-head ${cls}">${eyebrow ? `<p class="eyebrow mono">${glyph(glyphFor(eyebrow), 'glyph eyebrow-glyph')}${esc(eyebrow)}</p>` : ''}<h${level}${id ? ` id="${id}"` : ''}>${title}</h${level}>${lede ? `<p class="lede">${lede}</p>` : ''}</header>`;

// `mark`: a sigil name to stand faintly behind the title (default: one picked from the page),
// or false for none. `motif`: the moth above the eyebrow.
export const pageHero = ({ eyebrow, title, lede, motif = true, mark, path }) =>
  `<section class="page-hero">${mark === false ? '' : sigil(mark || sigilFor(path || eyebrow), 'sigil hero-sigil')}${motif === 'sigil' ? sigil('watcher', 'sigil hero-mark') : motif ? moth('moth hero-moth') : ''}<p class="eyebrow mono">${esc(eyebrow)}</p><h1>${title}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}${glyphLine(path || eyebrow, 7, 'glyph-line hero-glyphs')}</section>`;

// Responsive image: `src` without extension expects .webp + .jpg siblings.
export const pic = ({ src, alt, w, h, cls = '', eager = false, sizes }) => {
  if (/^https?:/.test(src) || /\.(png|jpe?g|webp|gif|svg)$/.test(src))
    return `<img class="${cls}" src="${esc(url(src))}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  return `<picture><source srcset="${url(src + '.webp')}" type="image/webp"><img class="${cls}" src="${url(src + '.jpg')}" alt="${esc(alt)}" width="${w}" height="${h}" ${sizes ? `sizes="${sizes}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
};

// The artist's own words: a list of paragraphs (or one string). A paragraph that starts
// with "> " becomes a highlighted standalone line.
export const voice = (paras, cls = '') =>
  `<div class="voice${cls ? ' ' + cls : ''}">${[]
    .concat(paras || [])
    .map((p) => (p.startsWith('> ') ? `<p class="beat">${esc(p.slice(2))}</p>` : `<p>${esc(p)}</p>`))
    .join('')}</div>`;

// One of her own videos (made ready by the admin: MP4 and a still). Nothing loads until play.
export const film = (v, cls, label) => `<figure class="${cls}"><video controls playsinline preload="none" poster="${url(v.src + '.jpg')}" width="${v.width}" height="${v.height}" style="--r:${(v.width / v.height).toFixed(4)}" aria-label="${esc(v.caption || label)}"><source src="${url(v.src + '.mp4')}" type="video/mp4"></video>${v.caption ? `<figcaption>${esc(v.caption)}</figcaption>` : ''}</figure>`;

export const placeholder = (text) => `<p class="placeholder mono" role="note"><span aria-hidden="true">✧</span> ${text}</p>`;

export const listenRow = (l, cls = '') =>
  `<ul class="listen ${cls}">${Object.entries(l)
    .map(([k, v]) => `<li>${ext(v, `<span class="mono">listen on</span> ${esc(linkLabels[k] || k)}`, 'btn btn-ghost')}</li>`)
    .join('')}</ul>`;

export const bandcampPlayer = (r, size = 'large') =>
  r.bandcampId
    ? `<div class="bc-player bc-${size}"><iframe title="${esc(r.title)} on Bandcamp" src="https://bandcamp.com/EmbeddedPlayer/album=${r.bandcampId}/size=large/bgcol=0c0b10/linkcol=b3a6c9/${size === 'large' ? 'tracklist=true/artwork=small/' : 'tracklist=false/artwork=none/'}transparent=true/" loading="lazy" seamless><a href="${esc(r.links.bandcamp)}">${esc(r.title)} by Nola Drift</a></iframe></div>`
    : '';

// A track's story, folded beneath it in the player. Native <details>: keyboard and
// screen-reader friendly, and works without JavaScript.
const trackStory = (t) =>
  `<details class="t-note t-story"><summary><span class="mono">the story</span><span class="t-sub">${esc(t.subtitle || t.title)}</span><span class="vh"> · ${esc(t.title)}</span></summary>${voice(t.note)}</details>`;

// Site audio player: for listening only. Tracks are play buttons, not links to the MP3s, so the
// site never offers the music as a download (no "Save link as…", no file opening on its own).
// Without JavaScript nothing plays; the note points to the streaming services instead.
// `compact` hides the track notes (home page / sound page).
export const audioPlayer = (r, { compact = false } = {}) => {
  const tracks = r.tracks.filter((t) => t.audio);
  if (!tracks.length) return '';
  return `<div class="nd-player${compact ? ' compact' : ''}" role="region" aria-label="Audio player: ${esc(r.title)}, ${tracks.length} track${tracks.length === 1 ? '' : 's'}. Nothing plays until you press play." data-player data-album="${esc(r.title)}" data-art="${esc(abs(r.cover + '.jpg'))}">
  <div class="np-bar">
    <span class="np-art">${pic({ src: r.cover, alt: '', w: 700, h: 700 })}</span>
    <div class="np-now">
      <span class="mono np-label">${esc(r.title)}</span>
      <span class="np-title" aria-live="polite"><span class="np-num">01 · </span>${esc(tracks[0].title)}</span>
    </div>
    <div class="np-ctrls" role="group" aria-label="Player controls">
      <button type="button" class="np-btn" data-prev aria-label="Previous track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg></button>
      <button type="button" class="np-btn np-play" data-play aria-label="Play ${esc(tracks[0].title)}"><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L20 12z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button>
      <button type="button" class="np-btn" data-next aria-label="Next track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg></button>
    </div>
  </div>
  <div class="np-seekrow">
    <span class="mono np-cur">0:00</span>
    <input class="np-seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Position in ${esc(tracks[0].title)}" aria-valuetext="0:00 of ${esc(tracks[0].time)}">
    <span class="mono np-dur">${esc(tracks[0].time)}</span>
  </div>
  <ol class="np-list">${tracks
    .map((t, i) => `<li${t.slug ? ` id="${esc(t.slug)}"` : ''}><button type="button" class="np-track" data-src="${url(t.audio)}" data-i="${i}" data-title="${esc(t.title)}"${t.slug ? ` data-slug="${esc(t.slug)}"` : ''}><span class="mono np-n">${String(t.n).padStart(2, '0')}</span><span class="np-t">${esc(t.title)}</span><span class="np-eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="mono np-time">${esc(t.time)}</span></button>${
      !compact ? (t.note ? trackStory(t) : `<div class="t-note">${placeholder('The story behind this track, in the artist’s words, is coming.')}</div>`) : ''
    }</li>`)
    .join('')}</ol>
  <audio preload="none" controlslist="nodownload noplaybackrate"></audio>
  <noscript><p class="np-noscript mono">Turn on JavaScript to listen here, or listen on Bandcamp, Spotify or Apple Music.</p></noscript>
</div>`;
};

export const releaseCard = (r) => `<article class="release-card">
  <a class="release-link" href="${url(`/discography/${r.slug}/`)}">
    <span class="cover-frame">${pic({ src: r.cover, alt: r.coverAlt, w: 700, h: 700 })}</span>
    <span class="release-meta"><span class="mono">${esc(r.type)} · ${esc(fmtDate(r.date))}</span><span class="release-title">${esc(r.title)}</span><span class="release-sum">${esc(r.summary)}</span></span>
  </a>
</article>`;
