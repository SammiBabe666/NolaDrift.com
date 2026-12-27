// ─────────────────────────────────────────────────────────────
// Shared building blocks: layout, navigation, footer, cards.
// Pages are plain template strings; nothing here runs in the browser.
// ─────────────────────────────────────────────────────────────

import { COUNTER, hasVideo, listenable } from './viewing.mjs';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Short content hash so browsers fetch a fresh copy whenever a file changes.
import { rooms, threads, releaseThreads } from './data/rooms.mjs';
export const ver = (rel) => { try { return createHash('sha1').update(readFileSync(new URL('../public' + rel, import.meta.url))).digest('hex').slice(0, 8); } catch { return '1'; } };
import { site, nav, navLinks, links, link, paypal, hub } from './data/site.mjs';
import { GLYPH_COUNT } from './glyphs.mjs';
import * as house from './data/house.mjs';
import { houseDoors, symbolSvg } from './house-render.mjs';
import { env, esc, url, abs, ext, fmtDate, moth, sigil, sigilFor, glyph, seeded, pickGlyphs, glyphFor, glyphLine, heading, pageHero, pic, voice, placeholder, listenRow, bandcampPlayer, audioPlayer, releaseCard } from './render-core.mjs';

// The template helpers that need no files live in render-core.mjs; re-exported here.
export * from './render-core.mjs';
env.ver = ver;
import { placeInscriptions } from './inscriptions.mjs';


// ── Google Tag Manager ───────────────────────────────────────
// The one GTM container for every Nola Drift page (GTM-NVW5WT8J). Every page this site
// builds goes through layout() or bare(), which add both parts, so new pages inherit it.
// The official snippet: the script as high in <head> as possible, the noscript iframe
// immediately after <body>. Never add a second copy or another container anywhere.
// Consent defaults (Google Consent Mode v2) come first: denied in the EU/EEA, UK and
// Switzerland until the visitor chooses in the banner (public/js/consent.js), granted
// elsewhere. The same snippet is used on the Daily Drift and the FX Mic Hub.
export const consentDefaults = () => `<!-- Consent defaults: must run before Google Tag Manager (see /js/consent.js) -->
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500,region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']});
gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});
(function(m){if(m){var v=m[1];gtag('consent','update',{analytics_storage:v,ad_storage:v,ad_user_data:v,ad_personalization:v});}})(document.cookie.match(/(?:^|;\\s*)nd_consent=(granted|denied)/));</script>`;
// Page facts for the GTM page view (e.g. which Journal entry this is), pushed before the container
// loads so the one page view carries them; never anything private.
const pageData = (d) => (d ? `\n<script>dataLayer.push(${JSON.stringify(d).replace(/</g, '\\u003c')});</script>` : '');
export const gtmHead = (p = {}) => (env.gtm ? `${consentDefaults()}${pageData(p.dataLayer)}
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${env.gtm}');</script>
<!-- End Google Tag Manager -->` : '');
export const gtmBody = () => (env.gtm ? `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${env.gtm}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->` : '');

// Escape text for HTML.
// The drift of glyphs: a still, very faint scatter of her script behind every page,
// mostly in the margins either side of the reading column, slowly surfacing and fading.
export const glyphField = (seed, count = 18) => {
  const rnd = seeded('field' + seed);
  const marks = pickGlyphs(rnd, count).map((n, i) => {
    const stray = i % 6 === 5; // one in six may wander in from the margins
    const side = i % 2 ? 1 : 0;
    const x = stray ? 14 + rnd() * 72 : side ? 89 + rnd() * 8 : 1.5 + rnd() * 8;
    const y = ((i + rnd() * 0.85) / count) * 100;
    const size = (1.5 + rnd() * 2.3).toFixed(2);
    const turn = Math.round(rnd() * 24 - 12);
    const delay = (-rnd() * 24).toFixed(1);
    return glyph(n, `glyph drift-glyph${stray ? ' is-stray' : ''}`, `left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--s:${size}rem;--r:${turn}deg;--d:${delay}s`);
  });
  return `<div class="glyph-field" aria-hidden="true">${marks.join('')}</div>`;
};

const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<defs>
<symbol id="moth" viewBox="0 0 120 80">
<g fill="currentColor">
<path d="M60 18c-3-6-7-9-10-8 2 1 5 4 7 9z" opacity=".7"/><path d="M60 18c3-6 7-9 10-8-2 1-5 4-7 9z" opacity=".7"/>
<path d="M57 26C44 8 18 2 6 8c-5 3-3 12 4 20 8 9 22 14 36 13 7-1 11-6 11-15z" opacity=".92"/>
<path d="M63 26C76 8 102 2 114 8c5 3 3 12-4 20-8 9-22 14-36 13-7-1-11-6-11-15z" opacity=".92"/>
<path d="M57 40c-12 1-26 8-31 18-3 7 1 13 8 12 10-1 20-12 24-24z" opacity=".75"/>
<path d="M63 40c12 1 26 8 31 18 3 7-1 13-8 12-10-1-20-12-24-24z" opacity=".75"/>
<ellipse cx="60" cy="38" rx="3.2" ry="17"/>
</g>
<g fill="none" stroke="var(--void, #09080c)" stroke-width="1" opacity=".55">
<circle cx="32" cy="22" r="6"/><circle cx="88" cy="22" r="6"/><circle cx="32" cy="22" r="2"/><circle cx="88" cy="22" r="2"/>
<path d="M14 14c12 2 26 8 38 16M106 14c-12 2-26 8-38 16M30 60c6-6 14-10 24-14M90 60c-6-6-14-10-24-14"/>
</g>
</symbol>
<filter id="static-f"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter>
</defs></svg>`;

// ── Head / SEO ───────────────────────────────────────────────
// Pixel size of a JPEG or PNG in public/ (for og:image:width/height), or null.
const sizeCache = {};
export function imageSize(path) {
  if (path in sizeCache) return sizeCache[path];
  let out = null;
  try {
    const f = new URL('../public/' + path.replace(/^\//, ''), import.meta.url);
    if (existsSync(f)) {
      const b = readFileSync(f);
      if (b[0] === 0x89 && b[1] === 0x50) out = { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
      else if (b[0] === 0xff && b[1] === 0xd8) {
        for (let i = 2; i < b.length - 9; ) {
          if (b[i] !== 0xff) { i++; continue; }
          const m = b[i + 1], len = b.readUInt16BE(i + 2);
          if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { out = { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }; break; }
          i += 2 + len;
        }
      }
    }
  } catch { out = null; }
  return (sizeCache[path] = out);
}

// The sharing image for a page: a path with an extension, preferring a large
// "-lg.jpg" version when one exists (release covers pass their base name).
export function shareImage(src) {
  let path = src || site.ogImage;
  if (!/\.(jpe?g|png|webp)$/i.test(path)) path = imageSize(path + '-lg.jpg') ? path + '-lg.jpg' : path + '.jpg';
  return { path, size: imageSize(path) };
}

// Where a page sits in the site, for breadcrumbs: [{ name, path }, …].
function crumbs(p) {
  if (p.path === '/' || p.noindex || p.forwardTo) return null;
  const out = [{ name: 'Nola Drift', path: '/' }];
  const parts = p.path.split('/').filter(Boolean);
  let acc = '/';
  parts.forEach((seg, i) => {
    acc += seg + '/';
    const last = i === parts.length - 1;
    const n = navLinks.find((x) => x.path === acc);
    out.push({ name: last ? p.crumb || p.title || site.name : n ? n.label : house.nameAt(acc) || seg.replace(/-/g, ' '), path: acc });
  });
  return out;
}

// Structured data every page shares: the page itself and its breadcrumb trail.
function pageLD(p, desc, canonical) {
  const graph = [{
    '@type': p.path === '/' ? 'WebSite' : 'WebPage',
    '@id': canonical + '#page',
    url: canonical,
    name: p.title || `Nola Drift — ${site.tagline.replace(/\.$/, '')}`,
    description: desc,
    inLanguage: 'en',
    ...(p.path === '/' ? { publisher: { '@id': abs('/') + '#nola-drift' } } : { isPartOf: { '@type': 'WebSite', '@id': abs('/') + '#page', name: 'Nola Drift', url: abs('/') } }),
  }];
  const c = crumbs(p);
  if (c) graph.push({ '@type': 'BreadcrumbList', itemListElement: c.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: abs(x.path) })) });
  return { '@context': 'https://schema.org', '@graph': graph };
}

function head(p) {
  const title = p.title ? `${p.title} · Nola Drift` : `Nola Drift — ${site.tagline.replace(/\.$/, '')}`;
  const desc = p.description || site.description;
  // A forwarding page (p.forwardTo) names its destination as canonical, so Google treats it
  // as a redirect to that address rather than as a page of its own (GitHub Pages can't send 301s).
  const canonical = p.forwardTo || abs(p.path);
  const img = shareImage(p.image);
  const og = abs(img.path);
  const wide = !img.size || img.size.w / img.size.h >= 1.5;
  const imgAlt = p.imageAlt || 'The Nola Drift blackletter wordmark, Nola above drift, in distressed black letters on white';
  const preview = env.siteUrl !== site.domain;
  // noindex only for the github.io preview and pages that are never meant to be found (the 404 page).
  // Forwarding pages carry no robots tag: a noindex there hides the redirect from Google.
  const robots = preview || p.noindex ? 'noindex' : p.forwardTo ? '' : 'index, follow, max-image-preview:large';
  const ld = [pageLD(p, desc, canonical), ...(p.jsonld || [])].map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${gtmHead(p)}
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canonical)}">
${robots ? `<meta name="robots" content="${robots}">` : ''}
<meta name="theme-color" content="#09080c">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="${p.ogType || 'website'}">
<meta property="og:site_name" content="Nola Drift">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(p.ogTitle || p.title || `Nola Drift — ${site.tagline.replace(/\.$/, '')}`)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:secure_url" content="${esc(og)}">
<meta property="og:image:type" content="${/\.png$/i.test(img.path) ? 'image/png' : 'image/jpeg'}">
${img.size ? `<meta property="og:image:width" content="${img.size.w}">\n<meta property="og:image:height" content="${img.size.h}">` : ''}
<meta property="og:image:alt" content="${esc(imgAlt)}">
<meta name="twitter:card" content="${wide ? 'summary_large_image' : 'summary'}">
<meta name="twitter:title" content="${esc(p.ogTitle || p.title || 'Nola Drift')}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(og)}">
<meta name="twitter:image:alt" content="${esc(imgAlt)}">
<link rel="icon" type="image/png" href="${url('/favicon.png')}">
<link rel="apple-touch-icon" href="${url('/apple-touch-icon.png')}">
<link rel="preload" href="${url('/fonts/fell-roman.woff')}" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="${url('/css/site.css')}?v=${ver('/css/site.css')}">
<script>document.documentElement.classList.replace('no-js','js')</script>
${ld}
${p.head || ''}
</head>`;
}

// ── Navigation ───────────────────────────────────────────────
// Rooms made in the House Builder join the menu wherever she chose to show them: under
// Explore the Drift, or in the main menu just before Contact.
function fullNav() {
  const explore = house.shown('explore'), menu = house.shown('menu');
  if (!explore.length && !menu.length) return nav;
  const item = (n) => ({ path: n.path, label: n.title, note: n.subtitle && n.subtitle.length <= 34 ? n.subtitle : '' });
  const out = nav.map((n) => (n.id === 'explore' ? { ...n, items: [...n.items, ...explore.map(item)] } : n));
  const at = out.findIndex((n) => n.path === '/contact/');
  out.splice(at < 0 ? out.length : at, 0, ...menu.map((n) => ({ path: n.path, label: n.title })));
  return out;
}
function header(p) {
  const isCur = (n) => !n.href && (p.path === n.path || (n.path !== '/drift/' && p.path.startsWith(n.path)));
  const item = (n) => `<li><a href="${n.href ? esc(n.href) : url(n.path)}"${isCur(n) ? ' aria-current="page"' : ''}>${esc(n.label)}${n.note ? `<span class="nav-note">${esc(n.note)}</span>` : ''}</a></li>`;
  const items = fullNav()
    .map((n) => {
      if (!n.items) return item(n);
      const here = n.items.some(isCur);
      // <details>: opens on click, Enter or Space; announced as expandable; needs no script.
      return `<li class="nav-group${here ? ' is-here' : ''}"><details class="nav-d" id="nav-${n.id}"${here ? ' data-here' : ''}><summary class="nav-sum"${here ? ' aria-current="true"' : ''}>${esc(n.label)}<span class="nav-caret" aria-hidden="true"></span></summary><ul class="nav-sub" aria-label="${esc(n.label)}">${n.items.map(item).join('')}</ul></details></li>`;
    })
    .join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="masthead">
  <a class="brand" href="${url('/')}" aria-label="Nola Drift — back to the threshold" title="Back to the threshold">
    <img src="${url('/images/nola-logo-silver-450.png')}" alt="" width="450" height="285">
    <span class="brand-sub">haunted comfort music</span>
  </a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">
    <span class="menu-lines" aria-hidden="true"></span><span class="menu-label">Menu</span>
  </button>
  <nav id="site-nav" class="site-nav" aria-label="Main">
    <ul>${items}</ul>
    <a class="nav-threshold" href="${url('/')}">↩ the threshold</a>
  </nav>
</header>`;
}

// The way to support her, at the foot of every page (the threshold, every room, the Observatory
// and everything made in the House Builder). Its address is the "coffee" link in data/site.mjs.
export const support = () => `<aside class="support" aria-label="Support Nola Drift">
  <p class="support-t">Support Nola Drift</p>
  <div class="support-ways">
  <a class="support-btn" href="${esc(link('coffee').url)}" rel="noopener" target="_blank"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13h17v7a7 7 0 0 1-7 7h-3a7 7 0 0 1-7-7zM23 15h2a3.5 3.5 0 0 1 0 7h-2.4M11 9c-2-2 2-3 0-5M17.5 9c-2-2 2-3 0-5"/></g></svg>Buy me a coffee<span class="vh"> (opens in a new tab)</span></a>
  <button type="button" class="support-pay-btn" data-button="${paypal.button}" data-client="${paypal.client}" aria-expanded="false" aria-controls="support-pay" hidden><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 27C7 20.5 4.5 16 4.5 11.8A6 6 0 0 1 16 9a6 6 0 0 1 11.5 2.800C27.5 16 25 20.5 16 27z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>PayPal or Venmo</button>
  </div>
  <div class="support-pay" id="support-pay" hidden><p class="support-pay-note" role="status"></p><div id="paypal-container-${paypal.button}"></div></div>
  <script src="${url('/js/support.js')}?v=${ver('/js/support.js')}" defer></script>
</aside>`;

function footer(p = {}) {
  const soc = links.map((l) => `<li>${ext(l.url, esc(l.label))}</li>`).join('');
  return `${support()}
<footer class="footer">
  ${glyphLine('footer' + (p.path || ''), 11, 'glyph-line footer-glyphs')}
  <div class="footer-seals" aria-hidden="true">${sigil('radiant', 'sigil seal')}${sigil('descent', 'sigil seal')}<span class="footer-moth">${moth()}</span>${sigil('vessel', 'sigil seal')}${sigil('watcher', 'sigil seal')}</div>
  <p class="footer-motto">Darkness does not have to make you cruel.</p>
  <ul class="footer-links" aria-label="Elsewhere">${soc}<li>${ext(hub.url, 'FX Mic Hub')}</li></ul>
  <p class="footer-meta mono">Nola Drift · ${esc(site.location)} · <a href="${url('/contact/')}">contact</a> · <a href="${url('/press-kit/')}">press kit</a> · <a href="${url('/privacy/')}">privacy</a> · <a href="#" data-consent-open>privacy choices</a></p>
  <p class="footer-meta mono small">© <span data-year>${new Date().getFullYear()}</span> Nola Drift. Music, words and images by the artist.</p>
</footer>`;
}

// The hidden inscriptions (src/data/inscriptions.mjs) go in last, wherever the registry says;
// a page that has one also gets its glyph font preloaded and the script that notices them.
function finish(html, p) {
  html = placeInscriptions(html, p.path, env.base);
  // the House Builder's styles, only on pages that show something from it
  if (html.includes('class="hs') || html.includes(' hs-')) html = html.replace('</head>', `<link rel="stylesheet" href="${url('/css/house.css')}?v=${ver('/css/house.css')}">\n</head>`);
  // the Viewing Room's counter, only on pages with a video (never in the admin's private previews)
  if (env.gtm && hasVideo(html)) html = listenable(html, env.siteUrl).replace('</body>', () => `<script src="${url('/js/viewing.js')}?v=${ver('/js/viewing.js')}" data-to="${process.env.VIEWING_ROOM_URL || COUNTER}" data-base="${env.base}" defer></script>\n</body>`);
  if (!html.includes('data-inscription=')) return html;
  const font = html.includes('dg-north insc-glyphs') ? '/fonts/northern-drift-glyphs.woff2' : '/fonts/drift-glyphs.woff2';
  return html
    .replace('</head>', `<link rel="preload" href="${url(font)}?v=${ver(font)}" as="font" type="font/woff2" crossorigin>\n</head>`)
    .replace('</body>', `<script type="module" src="${url('/js/inscriptions.mjs')}?v=${ver('/js/inscriptions.mjs')}"></script>\n</body>`);
}


// ── Rooms and threads (src/data/rooms.mjs) ───────────────────
const roomHref = (r) => (r.href ? esc(r.href) : url(r.path));
const roomKeyFor = (path = '') => {
  const hit = Object.entries(rooms).find(([, r]) => !r.href && r.path === path);
  if (hit) return hit[0];
  if (path.startsWith('/discography/')) return 'discography';
  if (path.startsWith('/observatory/')) return 'observatory';
  if (path.startsWith('/decoder/')) return 'decoder';
  if (path.startsWith('/shrine/')) return 'shrine';
  return '';
};
export const threadsFor = (path = '') =>
  threads[path] || (path.startsWith('/discography/') && path !== '/discography/' ? releaseThreads : null);

// "Where this leads": the rooms a page opens onto, at its foot.
export function threadsBlock(path, list = threadsFor(path)) {
  if (!list || !list.length) return '';
  return `<nav class="band leads" aria-labelledby="leads-h">
  <p class="eyebrow mono">${glyph(glyphFor('leads' + path), 'glyph eyebrow-glyph')}threads from this room</p>
  <h2 id="leads-h" class="leads-h">Where this leads</h2>
  <ul class="lead-list">${list.map(({ room, why }) => {
    const r = rooms[room];
    return `<li><a class="lead" href="${roomHref(r)}">${sigil(r.sigil, 'sigil lead-sigil')}<span class="lead-mark mono" aria-hidden="true">${esc(r.mark)}</span><strong class="lead-name">${esc(r.name)}</strong><span class="lead-why">${esc(why)}</span><span class="lead-arrow" aria-hidden="true">→</span></a></li>`;
  }).join('')}</ul>
</nav>`;
}

// A grid of rooms (the threshold, the foot of /drift/).
export const roomGrid = (keys, cls = 'room-grid') => `<ul class="${cls}">${keys.map((k) => {
  const r = rooms[k];
  if (!r) return houseTile(house.houseRoom(k));
  return `<li><a class="room-door" href="${roomHref(r)}">${sigil(r.sigil, 'sigil room-sigil')}<span class="room-mark mono" aria-hidden="true">${esc(r.mark)}</span><span class="room-name">${esc(r.name)}</span><span class="room-note mono">${esc(r.note)}</span></a></li>`;
}).join('')}</ul>`;

// The same tile for a room made in the House Builder, with the symbol she gave it.
const houseTile = (r) => (r ? `<li><a class="room-door" href="${url(r.path)}">${r.symbol?.startsWith('sigil:') ? symbolSvg(r.symbol, 'room-sigil') : sigil(sigilFor(r.path), 'sigil room-sigil')}<span class="room-mark mono" aria-hidden="true">${r.symbol && !r.symbol.startsWith('sigil:') ? symbolSvg(r.symbol, 'hs-mark', { media: house.houseMedia }) : '✧'}</span><span class="room-name">${esc(r.name)}</span><span class="room-note mono">${esc(r.note.length > 44 ? r.note.slice(0, 42).replace(/\s+\S*$/, '') + '…' : r.note)}</span></a></li>` : '');

// Pages she has added inside one of the older rooms, listed at its foot (nothing when there are none).
const roomPages = (path) => houseDoors(house.insideRoom(path), { media: house.houseMedia }, { title: 'Further into this room' });

// Full page.
export function layout(p) {
  const room = roomKeyFor(p.path);
  const bodyClass = [p.bodyClass, room && 'room-' + room].filter(Boolean).join(' ');
  return finish(`${head(p)}
<body class="${bodyClass}">
${gtmBody()}
${sprite}
<div class="grain" aria-hidden="true"></div>
${glyphField(p.path)}
${header(p)}
<main id="main" tabindex="-1">
${p.body}
${roomPages(p.path)}${p.threads === false ? '' : threadsBlock(p.path, p.threads)}
</main>
${footer(p)}
<script src="${url('/js/site.js')}?v=${ver('/js/site.js')}" defer></script>
${env.gtm ? `<script src="${url('/js/consent.js')}?v=${ver('/js/consent.js')}" data-theme="dark" defer></script>
<script src="${url('/js/downloads.js')}?v=${ver('/js/downloads.js')}" defer></script>` : ''}
${p.scripts || ''}
</body>
</html>`, p);
}

// Bare page (gateway, legacy redirects).
export function bare(p) {
  return finish(`${head(p)}
<body class="${p.bodyClass || ''}">
${gtmBody()}
${sprite}
${p.body}
${support()}
${env.gtm ? `<script src="${url('/js/consent.js')}?v=${ver('/js/consent.js')}" data-theme="dark" defer></script>
<script src="${url('/js/downloads.js')}?v=${ver('/js/downloads.js')}" defer></script>` : ''}
${p.scripts || ''}
</body>
</html>`, p);
}

// ── Components ───────────────────────────────────────────────

export const instrumentCard = (i, n) => `<article class="instrument" id="${i.id}">
  <figure class="inst-photo">${
    i.photo
      ? pic({ src: i.photo.src, alt: i.photo.alt, w: i.photo.w, h: i.photo.h })
      : `<div class="inst-ph" role="img" aria-label="Photograph of the ${esc(i.name)} coming soon">${moth('moth')}<span class="mono">photograph to come</span></div>`
  }</figure>
  <div class="inst-body">
    <p class="mono inst-no">${String(n + 1).padStart(2, '0')} · ${esc(i.kind)}</p>
    <h3>${esc(i.name)}</h3>
    <p class="mono inst-maker">${esc(i.maker)}</p>
    <dl class="inst-dl">
      <div><dt>Its role</dt><dd>${esc(i.role)}</dd></div>
      <div><dt>Why it’s interesting</dt><dd>${esc(i.why)}</dd></div>
      <div><dt>In the sound</dt><dd>${esc(i.sound)}</dd></div>
    </dl>
    ${i.extra ? `<p class="small">${esc(i.extra)}</p>` : ''}
    ${i.inHerWords ? `<blockquote class="her-words">${esc(i.inHerWords)}</blockquote>` : ''}
    ${i.placeholder ? placeholder(esc(i.placeholder)) : ''}
    ${i.link ? `<p>${i.link.url ? ext(i.link.url, `${esc(i.link.label)} ↗`, 'text-link') : `<a class="text-link" href="${url(i.link.path)}">${esc(i.link.label)} →</a>`}</p>` : ''}
  </div>
</article>`;

export const projectCard = (p) => `<article class="project" id="${p.id}">
  <figure class="project-img">${p.video ? `${video(p.video)}<figcaption class="mono">${esc(p.video.caption)}</figcaption>` : pic({ src: p.image, alt: p.imageAlt, w: p.imageSize[0], h: p.imageSize[1] })}</figure>
  <div class="project-body">
    <p class="mono">${esc(p.kind)} · ${esc(p.version)}</p>
    <h3>${esc(p.fullName)}</h3>
    <p class="project-tag">${esc(p.tagline)}</p>
    <p>${esc(p.description)}</p>
    <ul class="project-links">${p.links.map((l) => `<li>${ext(l.url, esc(l.label) + ' ↗', 'btn btn-ghost')}</li>`).join('')}${
      p.roomLink ? `<li><a class="btn" href="${url('/tarot/')}">Draw cards in the Tarot Room</a></li>` : ''
    }</ul>
  </div>
</article>`;

// A demo video hosted on the site. Nothing loads or plays until the visitor presses play.
export const video = (v) =>
  `<video class="demo-video" controls playsinline preload="none" poster="${url(v.poster)}" width="${v.size[0]}" height="${v.size[1]}" aria-label="${esc(v.label)}"><source src="${url(v.src)}" type="video/mp4"><a href="${url(v.src)}">Download the video (MP4)</a></video>`;

// One of the Other Works: an editorial entry rather than a card. The project's own
// screen if its repository publishes one; otherwise its control map, as text.
const controlMap = (w) => `<div class="ctrl-map">
    <table>
      <caption class="vh">${esc(w.name)}: what each encoder does on its two pages</caption>
      <thead><tr><th scope="col">encoder</th><th scope="col">page 1</th><th scope="col">page 2</th></tr></thead>
      <tbody>${w.controlMap.rows.map((r) => `<tr><th scope="row"><span class="ctrl-dot" style="--dot:${r.colour}" aria-hidden="true"></span>${esc(r.name)}</th><td>${esc(r.a)}</td><td>${esc(r.b)}</td></tr>`).join('')}</tbody>
    </table>
  </div>`;

export const workEntry = (w, n) => `<article class="work" id="${w.id}" style="--accent:${w.accent}" aria-labelledby="${w.id}-h">
  <header class="work-head">
    <p class="work-no mono"><span class="work-num">${String(n + 1).padStart(2, '0')}</span> ${esc(w.category)}</p>
    <h3 id="${w.id}-h">${esc(w.name)}<span class="work-sub">${esc(w.subtitle)}</span></h3>
  </header>
  <figure class="work-media">${
    w.video
      ? `${video(w.video)}<figcaption class="mono">${esc(w.video.caption)}</figcaption>`
      : w.image
      ? `${pic({ src: w.image, alt: w.imageAlt, w: w.imageSize[0], h: w.imageSize[1], sizes: '(min-width: 58rem) 34rem, 100vw' })}<figcaption class="mono">${esc(w.imageCaption)}</figcaption>`
      : `${controlMap(w)}<figcaption class="mono">The control map, from the project’s documentation. ${esc(w.controlMap.caption)}</figcaption>`
  }</figure>
  <div class="work-body">
    ${w.description.map((p, i) => `<p${i === 0 ? ' class="work-lede"' : ''}>${esc(p)}</p>`).join('')}
    <ul class="work-list" aria-label="Highlights">${w.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
    <dl class="work-facts">
      <div><dt>What it is</dt><dd>${esc(w.origin)}</dd></div>
      <div><dt>Where it stands</dt><dd>${esc(w.status)}</dd></div>
      <div><dt>Licence &amp; credit</dt><dd>${esc(w.credit)}</dd></div>
    </dl>
    ${w.note ? `<p class="small work-note">${esc(w.note)}</p>` : ''}
    <ul class="project-links">
      <li>${ext(w.repo.url, `${esc(w.repo.label)} <span class="mono">on GitHub</span> ↗`, 'btn')}</li>
      ${w.demo ? `<li>${ext(w.demo.url, `${esc(w.demo.label)} ↗`, 'btn btn-ghost')}</li>` : ''}
    </ul>
    <p class="work-top"><a class="text-link" href="#other-works">↑ back to the index</a></p>
  </div>
</article>`;

export const socialList = (cls = '') => `<ul class="social ${cls}">${links.map((l) => `<li>${ext(l.url, esc(l.label))}</li>`).join('')}</ul>`;
