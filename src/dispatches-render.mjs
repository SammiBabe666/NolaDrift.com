// ─────────────────────────────────────────────────────────────
// DISPATCHES FROM THE DRIFT — templates for the newest dispatch on the threshold (/) and for
// The Timeline (/timeline/).
//
// Like gallery-render.mjs this needs only data, never files: the build also publishes it at
// /_admin/dispatches-render.mjs so the Dispatches manager in the music admin can preview a post
// with exactly these templates before it goes live. Keep it free of node: imports.
//
// A dispatch is her own words (line breaks and emojis kept exactly), with up to ten photographs,
// each with an optional caption, and one short video (up to 30 seconds). Every photograph has two sizes (made by the admin, never cropped):
//   <image>-sm.jpg / -sm.webp   at most 800 px wide: what the post shows
//   <image>.jpg / .webp         at most 2000 px on the long side: what opens when it is pressed
// The full text is always in the page. public/js/dispatches.js folds long posts behind
// "Read more" (and lets them fold again with "Show less"), opens photographs larger, and shows
// The Timeline ten posts at a time. Without it, everything is simply shown.
// Styles: "Dispatches from the Drift" in site.css.
// ─────────────────────────────────────────────────────────────
import { esc, url, abs, moth, placeholder, glyphLine, film } from './render-core.mjs';

export const dispatchesIntro = {
  title: 'Dispatches from the Drift',
  text: 'Little transmissions from the Static Oracle. Thoughts, moments, photographs, and things worth leaving behind.',
};
export const timelineIntro = { title: 'The Timeline', text: 'Every little transmission left in the Drift.' };
export const TIMELINE_PATH = '/timeline/';
export const PAGE_SIZE = 10;
export const SMALL_WIDTH = 800;
// Longer than this (or more lines than LONG_LINES), a post starts folded on the threshold.
export const LONG_CHARS = 420;
export const LONG_LINES = 7;

export const smallSize = (p) => (p.width <= SMALL_WIDTH ? { w: p.width, h: p.height } : { w: SMALL_WIDTH, h: Math.round((p.height * SMALL_WIDTH) / p.width) });
export const postAnchor = (d) => 'dispatch-' + String(d.id).toLowerCase();
export const isLong = (text) => String(text || '').length > LONG_CHARS || String(text || '').split('\n').length > LONG_LINES;

// Her words exactly: a blank line starts a new paragraph, a single one breaks the line.
export const dispatchTextHtml = (text) =>
  String(text || '').trim().split(/\n\s*\n/).map((para) => `<p>${para.split('\n').map((l) => esc(l)).join('<br>')}</p>`).join('');

// The time she published it, as the site counts time (Eastern).
const TZ = 'America/New_York';
export const fmtWhen = (iso) => {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: TZ });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TZ });
  return `${day} · ${time}`;
};

const altOf = (p, text) => p.alt || p.caption || (text ? `Photograph from a dispatch: ${String(text).replace(/\s+/g, ' ').trim().slice(0, 120)}` : 'Photograph from a dispatch');

function photo(p, d, i, count) {
  const s = smallSize(p);
  const ratio = (p.width / p.height).toFixed(4);
  const set = (ext) => (p.width > SMALL_WIDTH ? `${url(p.image + '-sm' + ext)} ${s.w}w, ${url(p.image + ext)} ${p.width}w` : `${url(p.image + ext)} ${p.width}w`);
  const sizes = count === 1 ? '(min-width: 46rem) 42rem, 92vw' : '(min-width: 46rem) 21rem, 46vw';
  return `<li class="dsp-photo" style="--r:${ratio}">
      <figure>
        <a class="dsp-open" href="${url(p.image + '.jpg')}" data-webp="${url(p.image + '.webp')}" data-w="${p.width}" data-h="${p.height}" data-i="${i}">
          <picture><source type="image/webp" srcset="${set('.webp')}" sizes="${sizes}"><img src="${url(p.image + (p.width > SMALL_WIDTH ? '-sm' : '') + '.jpg')}" srcset="${set('.jpg')}" sizes="${sizes}" alt="${esc(altOf(p, d.text))}" width="${s.w}" height="${s.h}" loading="lazy" decoding="async"></picture>
          <span class="vh">(open larger)</span>
        </a>
        ${p.caption ? `<figcaption class="dsp-caption">${esc(p.caption)}</figcaption>` : ''}
      </figure>
    </li>`;
}

// One dispatch. `level`: its heading level (the date is the heading, so the Timeline reads as a list of moments).
export function dispatchPost(d, { level = 3, fold = false } = {}) {
  const imgs = d.images || [];
  const long = fold && isLong(d.text);
  return `<article class="dsp-post" id="${postAnchor(d)}" aria-labelledby="${postAnchor(d)}-t">
  <header class="dsp-meta">
    <span class="dsp-mark" aria-hidden="true">${moth('moth dsp-moth')}</span>
    <h${level} class="dsp-when mono" id="${postAnchor(d)}-t"><time datetime="${esc(d.publishedAt)}">${esc(fmtWhen(d.publishedAt))}</time></h${level}>
  </header>
  ${d.text ? `<div class="dsp-text${long ? ' dsp-long' : ''}" id="${postAnchor(d)}-x">${dispatchTextHtml(d.text)}</div>` : ''}
  ${imgs.length ? `<ul class="dsp-photos dsp-n${Math.min(imgs.length, 3)}" aria-label="${imgs.length === 1 ? 'Photograph' : `${imgs.length} photographs`}">${imgs.map((p, i) => photo(p, d, i, imgs.length)).join('')}</ul>` : ''}
  ${d.video ? film(d.video, 'dsp-film', 'A video from a dispatch') : ''}
  <p class="dsp-sign mono"><span aria-hidden="true">✧</span> Nola Drift · the static oracle</p>
</article>`;
}

// The threshold: the newest published dispatch (`posts` are in display order, newest first).
export function dispatchesSection(posts) {
  const latest = posts[0];
  return `<section class="dispatches" id="dispatches" aria-labelledby="dsp-h">
  <div class="dsp-frame">
    <div class="dsp-head">
      <h2 class="wn-h mono" id="dsp-h">${esc(dispatchesIntro.title)}</h2>
      <p class="dsp-sub">${esc(dispatchesIntro.text)}</p>
    </div>
    ${latest ? dispatchPost(latest, { level: 3, fold: true }) : placeholder('The first dispatch is still on its way through the static.')}
    <a class="dsp-all mono" href="${url(TIMELINE_PATH)}">${posts.length > 1 ? 'the timeline: every dispatch' : 'open the timeline'} <span aria-hidden="true">→</span></a>
  </div>
</section>`;
}

// The Facebook invitation, directly beneath the newest dispatch on the threshold. This is its only
// place on the site: keep it out of the footer, the Timeline and every other page.
// public/js/dispatches.js tells Google Tag Manager when it is seen and when its button is pressed.
export const facebookInvite = {
  url: 'https://www.facebook.com/share/14xYtaduKt8/?mibextid=wwXIfr', // her official Page
  title: 'Keep wandering with me.',
  line: 'The Drift doesn’t end when you leave this page.',
  text: 'Follow Nola Drift on Facebook for new music, studio experiments, behind-the-scenes moments, personal dispatches and little transmissions from my creative world.',
  button: 'Follow Nola Drift on Facebook',
};
const facebookMark = (cls) => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg>`;
export const facebookInvitation = (f = facebookInvite) => `<aside class="fb-invite" aria-labelledby="fbi-h" data-placement="below_dispatches">
  <div class="fbi-card">
    ${facebookMark('fbi-mark')}
    <h2 class="fbi-t" id="fbi-h">${esc(f.title)}</h2>
    <p class="fbi-line">${esc(f.line)}</p>
    <p class="fbi-text">${esc(f.text)}</p>
    <a class="fbi-btn" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${facebookMark('fbi-btn-mark')}<span>${esc(f.button)}</span><span class="vh"> (opens in a new tab)</span></a>
  </div>
</aside>`;

// /timeline/: every published dispatch, newest first.
export const timelineBody = (posts) => `<section class="band timeline" aria-label="Every dispatch, newest first">
  ${posts.length
    ? `<ol class="dsp-timeline" data-page="${PAGE_SIZE}">${posts.map((d) => `<li class="dsp-entry">${dispatchPost(d, { level: 2 })}</li>`).join('\n')}</ol>
  <p class="dsp-more-row"><button type="button" class="dsp-more mono" hidden>load older dispatches <span aria-hidden="true">✧</span></button></p>`
    : placeholder('The first dispatch is still on its way through the static.')}
  ${glyphLine('timeline', 7, 'glyph-line dsp-glyphs')}
</section>`;

// Structured data for search engines: the Timeline as a list of short posts.
export const timelineLD = (posts) => (posts.length ? {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: timelineIntro.title,
  description: timelineIntro.text,
  url: abs(TIMELINE_PATH),
  itemListElement: posts.slice(0, 50).map((d, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'SocialMediaPosting',
      '@id': abs(TIMELINE_PATH) + '#' + postAnchor(d),
      url: abs(TIMELINE_PATH) + '#' + postAnchor(d),
      datePublished: d.publishedAt,
      ...(d.updatedAt ? { dateModified: d.updatedAt } : {}),
      author: { '@type': 'MusicGroup', '@id': abs('/') + '#nola-drift', name: 'Nola Drift' },
      ...(d.text ? { articleBody: d.text } : {}),
      ...((d.images || []).length ? { image: d.images.map((p) => abs(p.image + '.jpg')) } : {}),
    },
  })),
} : null);
