// ─────────────────────────────────────────────────────────────
// THE HOUSE BUILDER — how a room or page looks.
//
// One renderer for every page made in the House Builder. It takes the page's data and a small
// context (its library files, the pages around it) and returns the inside of <main>.
// Published at /_admin/ too, so the admin's preview is drawn by exactly this code.
// Data only: no file system, no node: imports. Styles: "The House Builder" in public/css/house.css.
//
// ctx = {
//   media:    Map(id → library file: { kind, base, files, w, h, alt, name, time })
//   href:     (link) → address, or '' when it leads nowhere (house:<id> links are resolved here)
//   titleOf:  (link) → the name of the page a link leads to, or ''
//   parent:   { title, path } | null      children: [{ title, path, symbol, description, type }]
//   siblings: { prev, next }  each { title, path } | null
// }
// ─────────────────────────────────────────────────────────────

import { esc, url, sigil, glyph, moth, glyphLine, pickGlyphs, seeded, audioPlayer, sigilFor } from './render-core.mjs';
import { embedFor, readableAccent, MOTIFS } from './house-schema.mjs';

// ── Motifs: small line drawings made for the house, in currentColor ──
const S = (inner, vb = '0 0 100 100') => (cls = '', style = '') => `<svg class="hs-motif${cls ? ' ' + cls : ''}" viewBox="${vb}"${style ? ` style="${style}"` : ''} aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
const ray = (n, r1, r2, off = 0) => Array.from({ length: n }, (_, i) => { const a = ((i + off) / n) * Math.PI * 2 - Math.PI / 2; return `M${(50 + Math.cos(a) * r1).toFixed(1)} ${(50 + Math.sin(a) * r1).toFixed(1)}L${(50 + Math.cos(a) * r2).toFixed(1)} ${(50 + Math.sin(a) * r2).toFixed(1)}`; }).join('');
const starPath = (n, R, r) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r : R; return `${(50 + Math.cos(a) * q).toFixed(1)} ${(50 + Math.sin(a) * q).toFixed(1)}`; }).join('L') + 'Z';
const petals = (n, d, off = 0) => Array.from({ length: n }, (_, i) => `<path d="${d}" transform="rotate(${((i + off) * 360) / n} 50 50)"/>`).join('');
const MOTIF = {
  moth: (cls = '', style = '') => `<svg class="hs-motif hs-moth${cls ? ' ' + cls : ''}" viewBox="0 0 120 80"${style ? ` style="${style}"` : ''} aria-hidden="true" focusable="false"><use href="#moth"/></svg>`,
  moon: S(`<path d="M64 12a40 40 0 1 0 0 76 32 32 0 0 1 0-76z"/><path d="M50 26a28 28 0 0 0-8 44" opacity=".5"/><circle cx="76" cy="38" r="1.6"/><circle cx="84" cy="56" r="1"/><path d="${ray(4, 0, 5)}" transform="translate(28 4) scale(1 1)"/>`),
  star: S(`<path d="${starPath(8, 42, 12)}"/><circle cx="50" cy="50" r="5"/><path d="${ray(8, 24, 32, 0.5)}" opacity=".55"/>`),
  bloom: S(`${petals(6, 'M50 44C38 34 38 16 50 8c12 8 12 26 0 36z')}${petals(6, 'M50 40v-18', 0.5)}<circle cx="50" cy="50" r="7"/><circle cx="50" cy="50" r="2.4"/>`),
  key: S(`<circle cx="50" cy="24" r="16"/><circle cx="50" cy="24" r="7"/><path d="M50 40v48M50 72h14M50 84h18M64 72v6M68 84v6M42 46h16"/>`),
  candle: S(`<path d="M38 46h24v44H38zM30 90h40M50 46v-8M50 38c-9-7-6-16 0-26 6 10 9 19 0 26zM38 56c5 0 4 8 8 8s2-8 6-8"/><path d="${ray(8, 34, 40, 0.5)}" transform="translate(0 -26)" opacity=".5"/>`),
};
export const motif = (name, cls, style) => (MOTIF[name] || MOTIF.star)(cls, style);
const PHASES = '<svg class="hs-phases" viewBox="0 0 260 40" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="130" cy="20" r="14" fill="currentColor" fill-opacity=".22"/><path d="M88 8a12 12 0 1 0 0 24z" fill="currentColor" fill-opacity=".18"/><path d="M172 8a12 12 0 1 1 0 24z" fill="currentColor" fill-opacity=".18"/><path d="M48 10a10 10 0 1 0 0 20 14 14 0 0 1 0-20zM212 10a10 10 0 1 1 0 20 14 14 0 0 0 0-20z"/><path d="M4 20h20M236 20h20" opacity=".6"/></g></svg>';

// A symbol: one of her sigils or glyphs, a motif, a picture from the library, or a character.
export function symbolSvg(symbol, cls = '', ctx = null) {
  const [, kind, x] = String(symbol || '').match(/^(\w+):([\s\S]+)$/) || [];
  if (kind === 'sigil') return sigil(x, `sigil ${cls}`.trim());
  if (kind === 'glyph') return glyph(Number(x), `glyph ${cls}`.trim());
  if (kind === 'motif' && MOTIFS.includes(x)) return motif(x, cls);
  if (kind === 'text') return `<span class="hs-char ${cls}" aria-hidden="true">${esc(x)}</span>`;
  if (kind === 'media') { const m = ctx?.media?.get(x); if (m?.kind === 'image') return `<img class="hs-symimg ${cls}" src="${esc(url(smallSrc(m)))}" alt="" width="${m.w}" height="${m.h}" loading="lazy" decoding="async">`; }
  return '';
}

// ── Library pictures ──
const file = (m, k) => (m.files?.[k] ? m.base + k : '');
const smallSrc = (m) => file(m, '-sm.webp') || file(m, '.webp') || file(m, '.png') || file(m, '.jpg');
const SMALL = 800;
export function picture(m, { alt, cls = '', sizes = '(min-width: 48rem) 42rem, 100vw', eager = false } = {}) {
  if (!m || m.kind !== 'image') return '';
  const fallback = file(m, '.jpg') || file(m, '.png');
  const smW = Math.min(m.w, m.w >= m.h ? SMALL : Math.round((SMALL * m.w) / m.h));
  const set = file(m, '-sm.webp') && smW < m.w ? `${url(file(m, '-sm.webp'))} ${smW}w, ${url(file(m, '.webp'))} ${m.w}w` : url(file(m, '.webp'));
  return `<picture><source srcset="${esc(set)}"${/ \d+w/.test(set) ? ` sizes="${sizes}"` : ''} type="image/webp"><img${cls ? ` class="${cls}"` : ''} src="${esc(url(fallback))}" alt="${esc(alt ?? m.alt ?? '')}" width="${m.w}" height="${m.h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
}
const paras = (t) => String(t || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
const inline = (t) => esc(t || '').replace(/\n/g, '<br>');
const bytes = (n) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);

const anchor = (ctx, link, cls, inner) => {
  const h = ctx.href(link);
  if (!h) return '';
  const out = /^https?:\/\//i.test(h);
  return `<a class="${cls}" href="${esc(out || /^mailto:|^#/i.test(h) ? h : url(h))}"${out ? ' rel="noopener" target="_blank"' : ''}>${inner}${out ? '<span class="vh"> (opens in a new tab)</span>' : ''}</a>`;
};
const c = (b) => (b.align === 'center' ? ' is-center' : '');

// ── Blocks: one function each. An empty one draws nothing. ──
const DRAW = {
  heading: (b) => (b.text ? `<header class="hs-heading${c(b)}">${b.eyebrow ? `<p class="eyebrow mono">${esc(b.eyebrow)}</p>` : ''}<h2>${esc(b.text)}</h2></header>` : ''),
  subheading: (b) => (b.text ? `<h3 class="hs-sub${c(b)}">${esc(b.text)}</h3>` : ''),
  paragraph: (b) => (b.text ? `<div class="hs-text${c(b)}">${paras(b.text)}</div>` : ''),
  richtext: (b) => (b.html ? `<div class="hs-text hs-rich">${b.html}</div>` : ''),
  image: (b, x) => {
    const m = x.media.get(b.media);
    if (m?.kind !== 'image') return '';
    const pic = picture(m, { alt: b.alt || m.alt, sizes: b.size === 'wide' ? '(min-width: 72rem) 70rem, 100vw' : b.size === 'small' ? '(min-width: 40rem) 22rem, 80vw' : undefined });
    return `<figure class="hs-fig is-${b.size}">${(b.link && anchor(x, b.link, 'hs-figlink', pic)) || pic}${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ''}</figure>`;
  },
  gallery: (b, x) => {
    const items = (b.items || []).map((i) => ({ ...i, m: x.media.get(i.media) })).filter((i) => i.m?.kind === 'image');
    return items.length ? `<div class="hs-gallery is-${b.layout}"${b.layout === 'strip' ? ' tabindex="0" role="region" aria-label="Pictures, scroll sideways"' : ''}>${items.map((i) => `<figure>${picture(i.m, { alt: i.alt || i.m.alt, sizes: b.layout === 'large' ? '(min-width: 48rem) 34rem, 100vw' : '(min-width: 48rem) 22rem, 50vw' })}${i.caption ? `<figcaption>${inline(i.caption)}</figcaption>` : ''}</figure>`).join('')}</div>` : '';
  },
  video: (b, x) => {
    const m = x.media.get(b.media), e = b.url && embedFor(b.url);
    const cap = b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : '';
    if (e) return `<figure class="hs-fig is-column"><div class="hs-frame"><iframe src="${esc(e.src)}" title="${esc(b.title || `Video on ${e.site}`)}" loading="lazy" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>${cap}</figure>`;
    if (m?.kind !== 'video') return '';
    return `<figure class="hs-fig is-column"><video class="hs-video" controls playsinline preload="metadata"${m.w && m.h ? ` width="${m.w}" height="${m.h}"` : ''} aria-label="${esc(b.title || m.alt || m.name)}"><source src="${esc(url(file(m, '.mp4')))}#t=0.1" type="video/mp4"></video>${cap}</figure>`;
  },
  embed: (b) => {
    const e = b.url && embedFor(b.url);
    return e ? `<figure class="hs-fig is-column hs-embed"><iframe src="${esc(e.src)}" title="${esc(b.title || `Player on ${e.site}`)}" height="${e.height}" loading="lazy" allow="encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ''}</figure>` : '';
  },
  // The site's own player: listening only, never a link to the file.
  audio: (b, x) => {
    const tracks = (b.tracks || []).map((t) => ({ ...t, m: x.media.get(t.media) })).filter((t) => t.m?.kind === 'audio');
    if (!tracks.length) return '';
    const art = x.media.get(b.cover);
    const player = audioPlayer({ title: b.title || tracks[0].title || tracks[0].m.name, cover: '/images/nola-crown', tracks: tracks.map((t, i) => ({ n: i + 1, title: t.title || t.m.name, audio: file(t.m, '.mp3'), time: t.m.time || '' })) }, { compact: true });
    return `<div class="hs-audio">${art?.kind === 'image' ? player.replace(/<span class="np-art">[\s\S]*?<\/picture><\/span>/, () => `<span class="np-art">${picture(art, { alt: '', sizes: '8rem' })}</span>`) : player}</div>`;
  },
  button: (b, x) => { const a = b.label ? anchor(x, b.link, `btn${b.look === 'outline' ? ' btn-ghost' : b.look === 'accent' ? ' hs-btn-accent' : ''}`, esc(b.label)) : ''; return a ? `<p class="hs-btns${c(b)}">${a}</p>` : ''; },
  link: (b, x) => { const a = b.label || b.url ? anchor(x, b.url, 'hs-door', `<span class="hs-door-t">${esc(b.label || b.url)}</span>${b.note ? `<span class="hs-door-n">${esc(b.note)}</span>` : ''}<span class="hs-door-a" aria-hidden="true">${/^https?:/i.test(b.url || '') ? '↗' : '→'}</span>`) : ''; return a; },
  pagelink: (b, x) => anchor(x, b.link, 'hs-door', `<span class="hs-door-t">${esc(b.label || x.titleOf(b.link) || b.link)}</span>${b.note ? `<span class="hs-door-n">${esc(b.note)}</span>` : ''}<span class="hs-door-a" aria-hidden="true">→</span>`),
  quote: (b) => (b.text ? `<figure class="hs-quote"><blockquote>${paras(b.text)}</blockquote>${b.by ? `<figcaption class="mono">${esc(b.by)}</figcaption>` : ''}</figure>` : ''),
  divider: (b, x) => `<div class="hs-divider is-${b.look}" role="presentation">${{ moth: () => motif('moth'), moons: () => PHASES, stars: () => motif('star', 'sm') + motif('star') + motif('star', 'sm'), blooms: () => motif('bloom', 'sm') + motif('bloom') + motif('bloom', 'sm'), glyphs: () => glyphLine(x.path + b.id, 7), sigil: () => sigil(sigilFor(x.path + b.id)), line: () => '' }[b.look]()}</div>`,
  collapse: (b) => (b.title || b.html ? `<details class="hs-fold"${b.open ? ' open' : ''}><summary>${esc(b.title || 'Open')}</summary><div class="hs-text hs-rich">${b.html || ''}</div></details>` : ''),
  columns2: (b, x) => columns(b, x, 2),
  columns3: (b, x) => columns(b, x, 3),
  cards: (b, x) => {
    const cards = (b.cards || []).map((k) => {
      const m = x.media.get(k.media);
      const inner = `${m?.kind === 'image' ? `<span class="hs-card-img">${picture(m, { alt: k.alt || m.alt, sizes: '(min-width: 48rem) 22rem, 100vw' })}</span>` : ''}${k.title ? `<strong class="hs-card-t">${esc(k.title)}</strong>` : ''}${k.text ? `<span class="hs-card-p">${inline(k.text)}</span>` : ''}`;
      return `<li>${(k.link && anchor(x, k.link, 'hs-card', inner)) || `<div class="hs-card">${inner}</div>`}</li>`;
    });
    return cards.length ? `<ul class="hs-cards">${cards.join('')}</ul>` : '';
  },
  file: (b, x) => {
    const m = x.media.get(b.media);
    if (!m || m.kind !== 'file') return '';
    const [k, f] = Object.entries(m.files)[0];
    return `<a class="hs-door hs-file" href="${esc(url(m.base + k))}" download><span class="hs-door-t">${esc(b.label || m.name)}</span><span class="hs-door-n">${esc([b.note, `${k.slice(1).toUpperCase()}, ${bytes(f.size)}`].filter(Boolean).join(' · '))}</span><span class="hs-door-a" aria-hidden="true">↓</span></a>`;
  },
  symbol: (b, x) => { const s = symbolSvg(b.symbol, 'hs-sym', x); return s ? `<figure class="hs-symbol is-${b.size}">${s}${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure>` : ''; },
  feature: (b, x) => {
    const m = x.media.get(b.media);
    if (!b.title && !b.text && !m) return '';
    return `<section class="hs-feature${m?.kind === 'image' ? '' : ' no-img'}">${m?.kind === 'image' ? `<div class="hs-feature-img">${picture(m, { alt: b.alt || m.alt, sizes: '(min-width: 58rem) 32rem, 100vw' })}</div>` : ''}<div class="hs-feature-b">${b.eyebrow ? `<p class="eyebrow mono">${esc(b.eyebrow)}</p>` : ''}${b.title ? `<h2>${esc(b.title)}</h2>` : ''}${paras(b.text)}${b.link ? anchor(x, b.link, 'btn btn-ghost', esc(b.label || 'Step inside')) : ''}</div></section>`;
  },
  callout: (b) => (b.title || b.text ? `<aside class="hs-callout is-${b.look}">${b.title ? `<p class="hs-callout-t">${esc(b.title)}</p>` : ''}${paras(b.text)}</aside>` : ''),
};
function columns(b, x, n) {
  const col = (k) => { const m = x.media.get(k.media); return `<div class="hs-col">${m?.kind === 'image' ? picture(m, { alt: k.alt || m.alt, sizes: `(min-width: 48rem) ${n === 2 ? 32 : 22}rem, 100vw` }) : ''}${k.title ? `<h3>${esc(k.title)}</h3>` : ''}${k.html ? `<div class="hs-text hs-rich">${k.html}</div>` : ''}</div>`; };
  const cols = b.cols || [];
  return cols.some((k) => Object.keys(k).length) ? `<div class="hs-cols is-${n}">${cols.map(col).join('')}</div>` : '';
}

const WIDE = new Set(['gallery', 'columns2', 'columns3', 'cards', 'feature']);
export const drawBlock = (b, ctx) => {
  const inner = DRAW[b.type] ? DRAW[b.type](b, ctx) : '';
  return inner ? `<div class="hs-b hs-b-${b.type}${WIDE.has(b.type) || (b.type === 'image' && b.size === 'wide') ? ' is-widest' : ''}" id="h-${b.id}">${inner}</div>` : '';
};

// ── The page around the blocks ──
function decor(kind, seed) {
  if (!kind || kind === 'none') return '';
  const rnd = seeded('decor' + seed);
  const name = { moths: 'moth', moons: 'moon', stars: 'star', blooms: 'bloom' }[kind];
  const nums = kind === 'glyphs' ? pickGlyphs(rnd, 10) : [];
  const marks = Array.from({ length: 10 }, (_, i) => {
    const st = `--x:${(i % 2 ? 84 + rnd() * 12 : 2 + rnd() * 11).toFixed(1)}%;--y:${(4 + i * 9.6 + rnd() * 5).toFixed(1)}%;--s:${(1.6 + rnd() * 3.2).toFixed(2)}rem;--r:${Math.round(rnd() * 60 - 30)}deg`;
    return name ? motif(name, 'hs-stray', st) : glyph(nums[i], 'glyph hs-stray', st);
  });
  return `<div class="hs-decor" aria-hidden="true">${marks.join('')}</div>`;
}

export function houseHero(d, ctx) {
  const img = ctx.media.get(d.image);
  const pic = img?.kind === 'image' ? picture(img, { alt: d.imageAlt || img.alt, sizes: '100vw', eager: true }) : '';
  const sym = symbolSvg(d.symbol, 'hs-hero-sym', ctx);
  const words = `<div class="hs-hero-w">${sym}${ctx.parent ? `<p class="eyebrow mono"><a href="${esc(url(ctx.parent.path))}">${esc(ctx.parent.title)}</a></p>` : `<p class="eyebrow mono">${d.type === 'room' ? 'a room of the house' : 'nola drift'}</p>`}<h1>${esc(d.title)}</h1>${d.subtitle ? `<p class="lede">${esc(d.subtitle)}</p>` : ''}</div>`;
  const plate = pic ? `<div class="hs-plate">${pic}</div>` : '';
  return `<header class="hs-hero is-${d.layout}${pic ? ' has-img' : ''}">${plate}${words}${d.layout === 'hall' ? glyphLine(ctx.path, 7, 'glyph-line hero-glyphs') : ''}</header>`;
}

// The pages and rooms inside a room, as doors. Also used on the older rooms (lib.mjs).
export function houseDoors(list, ctx, { title = 'In this room', id = 'hs-inside' } = {}) {
  if (!list.length) return '';
  return `<nav class="band hs-inside" aria-labelledby="${id}">
  <h2 class="hs-inside-h" id="${id}">${esc(title)}</h2>
  <ul class="hs-doors">${list.map((n) => `<li><a class="hs-door has-sym" href="${esc(url(n.path))}">${symbolSvg(n.symbol, 'hs-door-s', ctx) || motif(n.type === 'room' ? 'key' : 'star', 'hs-door-s')}<span class="hs-door-t">${esc(n.title)}</span>${n.description || n.subtitle ? `<span class="hs-door-n">${esc(n.description || n.subtitle)}</span>` : ''}<span class="hs-door-a" aria-hidden="true">→</span></a></li>`).join('')}</ul>
</nav>`;
}

export function houseBody(d, ctx) {
  const accent = readableAccent(d.accent);
  const blocks = (d.blocks || []).map((b) => drawBlock(b, ctx)).filter(Boolean).join('\n');
  const { prev, next } = ctx.siblings || {};
  const way = [prev && `<a class="hs-way-p" href="${esc(url(prev.path))}"><span class="mono">before this</span>${esc(prev.title)}</a>`, next && `<a class="hs-way-n" href="${esc(url(next.path))}"><span class="mono">after this</span>${esc(next.title)}</a>`].filter(Boolean).join('');
  return `<article class="hs is-${d.layout}"${accent ? ` style="--hs:${accent};--hs-deep:${d.accent}"` : ''}>
${decor(d.decor, ctx.path)}
${houseHero(d, ctx)}
${d.intro || blocks ? `<div class="hs-flow">
${d.intro ? `<div class="hs-b hs-intro"><div class="hs-text hs-rich">${d.intro}</div></div>` : ''}
${blocks}
</div>` : ''}
${houseDoors(ctx.children || [], ctx, { title: d.type === 'room' ? 'In this room' : 'Further in' })}
<nav class="band hs-foot" aria-label="Where this leads">${way ? `<div class="hs-way">${way}</div>` : ''}<p class="center">${ctx.parent ? `<a class="btn" href="${esc(url(ctx.parent.path))}">Back to ${esc(ctx.parent.title)}</a> ` : ''}<a class="btn btn-ghost" href="${url('/drift/')}">Wander the house</a></p></nav>
</article>`;
}

// The words of a page, for descriptions.
export const plainText = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
export function describeDoc(d) {
  const first = [d.seoDescription, d.description, d.subtitle && plainText(d.intro) ? `${d.subtitle}. ${plainText(d.intro)}` : plainText(d.intro) || d.subtitle, ...(d.blocks || []).map((b) => b.text || plainText(b.html))].find((t) => t && t.length > 3) || '';
  return first.replace(/\s+/g, ' ').trim();
}
export { moth };
