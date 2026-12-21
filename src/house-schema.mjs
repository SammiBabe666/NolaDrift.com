// ─────────────────────────────────────────────────────────────
// THE HOUSE BUILDER — the one description of what a room or page may contain.
//
// Rooms and pages are made in the admin's House Builder and stored as data, never as code:
//   a room or page = its fields (name, address, look, where it appears) + a list of blocks.
//
// The SAME file is used by the admin (public/js/house-schema.js there: it cleans every page
// before it is saved) and by this site (the build refuses a page that is not already clean).
// Keep the two copies identical; the admin's tests compare them. No imports and no node: APIs,
// so it runs in Node, in a Cloudflare Worker and in a browser. The two helpers it needs
// (cleanHtml, safeHref, from journal-html) are passed in.
//
// To add a kind of block: add it to BLOCKS here, draw it in house-render.mjs, and describe its
// fields in the admin's house-blocks.js.
// ─────────────────────────────────────────────────────────────

export const NODE_ID = /^ND-H-\d{3,}$/;
export const MEDIA_ID = /^ND-M-\d{3,}$/;
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MAX_DEPTH = 5;
export const MAX_BLOCKS = 200;
export const LAYOUTS = ['hall', 'chamber', 'manuscript', 'shrine'];
export const DECOR = ['none', 'moths', 'moons', 'stars', 'blooms', 'glyphs'];
export const DIVIDERS = ['moth', 'moons', 'stars', 'blooms', 'glyphs', 'sigil', 'line'];
export const MOTIFS = ['moth', 'moon', 'star', 'bloom', 'key', 'candle'];
export const SIGIL_KEYS = ['radiant', 'descent', 'watcher', 'vessel'];
export const PLACES = ['rooms', 'explore', 'menu', 'parent', 'observatory'];
// Addresses no room may take, whatever is on the site today.
export const RESERVED = ['admin', 'api', 'assets', 'audio', 'css', 'data', 'downloads', 'fonts', 'images', 'index', 'js', 'media', 'robots', 'sitemap', 'video', 'omen', 'experiment', 'daily'];

const ctl = /[\u0000-\u0008\u000b-\u001f\u007f\u2028\u2029]/g;
const area = (s, max) => (typeof s === 'string' ? s.replace(/\r\n?/g, '\n').replace(ctl, '').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max).trim() : '');
const line = (s, max) => area(typeof s === 'string' ? s.replace(/\s+/g, ' ') : '', max);
const pick = (v, list, d) => (list.includes(v) ? v : d);
const list = (v, max) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object').slice(0, max) : []);

export const slugify = (s, max = 60) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, max).replace(/^-+|-+$/g, '');

// A symbol is one short string: sigil:radiant · glyph:12 · motif:moth · media:ND-M-001 · text:❦
export function cleanSymbol(v) {
  const s = String(v || '');
  const m = s.match(/^(sigil|glyph|motif|media|text):([\s\S]+)$/);
  if (!m) return '';
  const [, k, x] = m;
  if (k === 'sigil') return SIGIL_KEYS.includes(x) ? s : '';
  if (k === 'motif') return MOTIFS.includes(x) ? s : '';
  if (k === 'glyph') return /^[1-9]\d?$/.test(x) && Number(x) <= 52 ? s : '';
  if (k === 'media') return MEDIA_ID.test(x) ? s : '';
  const t = [...x.replace(ctl, '').replace(/[<>&"]/g, '').trim()].slice(0, 4).join('').trim();
  return t ? 'text:' + t : '';
}
export const cleanAccent = (v) => (/^#[0-9a-f]{6}$/i.test(String(v || '')) ? String(v).toLowerCase() : '');

// ── Players from other sites: only these, always from an address built here ──
export function embedFor(raw) {
  let s = String(raw || '').trim();
  const src = s.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i); // a pasted embed code: only its address is read
  if (src) s = src[1].replace(/&amp;/g, '&');
  if (/^\/\//.test(s)) s = 'https:' + s;
  if (!/^https?:\/\//i.test(s) && /^(www\.|m\.)?(youtube|youtu\.be|vimeo|open\.spotify|music\.apple|soundcloud|bandcamp)/i.test(s)) s = 'https://' + s;
  let u;
  try { u = new URL(s); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const h = u.hostname.toLowerCase().replace(/^(www|m)\./, ''), p = u.pathname;
  let m;
  if (h === 'youtu.be' || h === 'youtube.com' || h === 'music.youtube.com' || h === 'youtube-nocookie.com') {
    const id = h === 'youtu.be' ? p.slice(1).split('/')[0] : u.searchParams.get('v') || (p.match(/^\/(?:embed|shorts|live|v)\/([^/?]+)/) || [])[1];
    return /^[\w-]{11}$/.test(id || '') ? { site: 'YouTube', kind: 'video', url: `https://www.youtube.com/watch?v=${id}`, src: `https://www.youtube-nocookie.com/embed/${id}` } : null;
  }
  if (h === 'vimeo.com' || h === 'player.vimeo.com') {
    m = p.match(/^\/(?:video\/)?(\d{5,12})(?:\/([0-9a-f]{6,16}))?/);
    if (!m) return null;
    const hash = m[2] || (/^[0-9a-f]{6,16}$/.test(u.searchParams.get('h') || '') ? u.searchParams.get('h') : '');
    return { site: 'Vimeo', kind: 'video', url: `https://vimeo.com/${m[1]}${hash ? '/' + hash : ''}`, src: `https://player.vimeo.com/video/${m[1]}?dnt=1${hash ? '&h=' + hash : ''}` };
  }
  if (h === 'open.spotify.com') {
    m = p.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]{10,40})/);
    return m ? { site: 'Spotify', kind: 'audio', url: `https://open.spotify.com/${m[1]}/${m[2]}`, src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, height: m[1] === 'track' || m[1] === 'episode' ? 152 : 352 } : null;
  }
  if (h === 'music.apple.com' || h === 'embed.music.apple.com') {
    if (!/^\/[a-z]{2}\/(album|playlist|artist|song|music-video)\/[A-Za-z0-9%._~/-]+$/.test(p)) return null;
    const i = /^\d+$/.test(u.searchParams.get('i') || '') ? `?i=${u.searchParams.get('i')}` : '';
    return { site: 'Apple Music', kind: 'audio', url: `https://music.apple.com${p}${i}`, src: `https://embed.music.apple.com${p}${i}`, height: i || /\/song\//.test(p) ? 175 : 450 };
  }
  if (h === 'soundcloud.com' && /^\/[\w-]+\/[\w-]+/.test(p)) {
    const page = 'https://soundcloud.com' + p.replace(/[^\w/-]/g, '');
    return { site: 'SoundCloud', kind: 'audio', url: page, src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(page)}&color=%233a2b56&visual=false`, height: 166 };
  }
  if (h === 'w.soundcloud.com' && p.startsWith('/player')) return embedFor(u.searchParams.get('url') || '');
  if (h === 'bandcamp.com' && (m = p.match(/^\/EmbeddedPlayer\/.*?\b(album|track)=(\d{4,15})/))) {
    const t = p.match(/\btrack=(\d{4,15})/);
    const ref = m[1] === 'album' && t ? `album=${m[2]}/track=${t[1]}` : `${m[1]}=${m[2]}`;
    const base = `https://bandcamp.com/EmbeddedPlayer/${m[1] === 'album' ? 'album' : 'track'}=${m[2]}/${m[1] === 'album' && t ? `track=${t[1]}/` : ''}`;
    return { site: 'Bandcamp', kind: 'audio', url: `https://bandcamp.com/EmbeddedPlayer/${ref}/`, src: `${base}size=large/bgcol=0c0b10/linkcol=b3a6c9/tracklist=${m[1] === 'album' ? 'true' : 'false'}/artwork=small/transparent=true/`, height: m[1] === 'album' ? 340 : 120 };
  }
  return null;
}

export function makeHouse({ cleanHtml, safeHref }) {
  const html = (v, max = 200000) => { const s = String(v || ''); return s.length > max ? cleanHtml(s.slice(0, max)) : cleanHtml(s); };
  // A link: another room or page by its id (it keeps working when that page moves), a page on the
  // site, or a full address.
  const href = (v) => { const s = String(v || '').trim(); return /^house:ND-H-\d{3,}$/.test(s) ? s : safeHref(s); };
  const media = (v) => (MEDIA_ID.test(String(v || '')) ? String(v) : '');
  const align = (v) => pick(v, ['left', 'center'], 'left');

  // Each kind of block: what it is called, and what of it is kept.
  const BLOCKS = {
    heading: (b) => ({ text: line(b.text, 200), eyebrow: line(b.eyebrow, 80), align: align(b.align) }),
    subheading: (b) => ({ text: line(b.text, 200), align: align(b.align) }),
    paragraph: (b) => ({ text: area(b.text, 20000), align: align(b.align) }),
    richtext: (b) => ({ html: html(b.html) }),
    image: (b) => ({ media: media(b.media), alt: line(b.alt, 600), caption: area(b.caption, 1000), size: pick(b.size, ['small', 'column', 'wide'], 'column'), link: href(b.link) }),
    gallery: (b) => ({ items: list(b.items, 60).map((x) => keep({ media: media(x.media), alt: line(x.alt, 600), caption: line(x.caption, 600) })).filter((x) => x.media), layout: pick(b.layout, ['grid', 'large', 'strip'], 'grid') }),
    video: (b) => ({ url: embedFor(b.url)?.kind === 'video' ? embedFor(b.url).url : '', media: media(b.media), title: line(b.title, 200), caption: area(b.caption, 1000) }),
    embed: (b) => ({ url: embedFor(b.url)?.kind === 'audio' ? embedFor(b.url).url : '', title: line(b.title, 200), caption: area(b.caption, 1000) }),
    audio: (b) => ({ title: line(b.title, 200), tracks: list(b.tracks, 60).map((x) => keep({ media: media(x.media), title: line(x.title, 200) })).filter((x) => x.media), cover: media(b.cover) }),
    button: (b) => ({ label: line(b.label, 100), link: href(b.link), look: pick(b.look, ['solid', 'outline', 'accent'], 'solid'), align: align(b.align) }),
    link: (b) => ({ label: line(b.label, 200), url: href(b.url), note: line(b.note, 300) }),
    pagelink: (b) => ({ link: href(b.link), label: line(b.label, 200), note: line(b.note, 300) }),
    quote: (b) => ({ text: area(b.text, 4000), by: line(b.by, 200) }),
    divider: (b) => ({ look: pick(b.look, DIVIDERS, 'moth') }),
    collapse: (b) => ({ title: line(b.title, 200), html: html(b.html), open: b.open === true }),
    columns2: (b) => ({ cols: cols(b.cols, 2) }),
    columns3: (b) => ({ cols: cols(b.cols, 3) }),
    cards: (b) => ({ cards: list(b.cards, 40).map((x) => keep({ title: line(x.title, 160), text: area(x.text, 1200), media: media(x.media), alt: line(x.alt, 600), link: href(x.link) })).filter((x) => Object.keys(x).length) }),
    file: (b) => ({ media: media(b.media), label: line(b.label, 200), note: line(b.note, 400) }),
    symbol: (b) => ({ symbol: cleanSymbol(b.symbol), size: pick(b.size, ['small', 'medium', 'large'], 'medium'), caption: line(b.caption, 300) }),
    feature: (b) => ({ eyebrow: line(b.eyebrow, 80), title: line(b.title, 200), text: area(b.text, 3000), media: media(b.media), alt: line(b.alt, 600), link: href(b.link), label: line(b.label, 100) }),
    callout: (b) => ({ title: line(b.title, 200), text: area(b.text, 4000), look: pick(b.look, ['note', 'whisper', 'omen', 'inscription'], 'note') }),
  };
  const cols = (v, n) => { const a = list(v, n); return Array.from({ length: n }, (_, i) => keep({ title: line(a[i]?.title, 200), media: media(a[i]?.media), alt: line(a[i]?.alt, 600), html: html(a[i]?.html, 60000) })); };
  // empty and default-looking optional values are left out, so the data stays small
  const keep = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== false && v !== undefined));

  function cleanBlocks(v) {
    const seen = new Set();
    const out = [];
    for (const [i, b] of list(v, MAX_BLOCKS).entries()) {
      const f = Object.hasOwn(BLOCKS, b.type) ? BLOCKS[b.type] : null;
      if (!f) continue;
      let id = /^b[a-z0-9]{2,16}$/.test(String(b.id || '')) ? b.id : `b${String(i + 1).padStart(3, '0')}`;
      for (let k = 2; seen.has(id); k++) id = `b${String(i + 1).padStart(3, '0')}x${k}`;
      seen.add(id);
      out.push({ id, type: b.type, ...keep(f(b)) });
    }
    return out;
  }

  const DEFAULT_SHOW = { room: { rooms: true, explore: true, menu: false, parent: true, observatory: false }, page: { rooms: false, explore: false, menu: false, parent: true, observatory: false } };

  // A whole room or page, cleaned. Times and its id are given by the server.
  function cleanDoc(d) {
    const type = d.type === 'room' ? 'room' : 'page';
    const title = line(d.title, 160);
    const show = Object.fromEntries(PLACES.map((k) => [k, typeof d.show?.[k] === 'boolean' ? d.show[k] : DEFAULT_SHOW[type][k]]));
    const parent = /^(?:ND-H-\d{3,}|room:[A-Za-z]{2,30})$/.test(String(d.parent || '')) ? String(d.parent) : '';
    return {
      ...(NODE_ID.test(String(d.id || '')) ? { id: d.id } : {}),
      type,
      ...keep({
        parent,
        slug: SLUG.test(String(d.slug || '')) && String(d.slug).length <= 80 ? d.slug : slugify(d.slug || title),
        title,
        subtitle: line(d.subtitle, 240),
        description: line(d.description, 400),
        intro: html(d.intro, 100000),
        symbol: cleanSymbol(d.symbol),
        image: media(d.image),
        imageAlt: media(d.image) ? line(d.imageAlt, 600) : '',
        accent: cleanAccent(d.accent),
      }),
      layout: pick(d.layout, LAYOUTS, 'hall'),
      decor: pick(d.decor, DECOR, 'none'),
      show,
      ...keep({ seoTitle: line(d.seoTitle, 110), seoDescription: line(d.seoDescription, 300) }),
      blocks: cleanBlocks(d.blocks),
      ...keep({ createdAt: iso(d.createdAt), updatedAt: iso(d.updatedAt), publishedAt: iso(d.publishedAt) }),
    };
  }
  const iso = (v) => (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(String(v || '')) ? String(v) : '');

  // The short form kept in the index: enough to draw menus, lists and the directory.
  function summaryOf(d) {
    const m = mediaOf(d);
    return {
      id: d.id, type: d.type,
      ...keep({ parent: d.parent || '', slug: d.slug || '', title: d.title || '', subtitle: d.subtitle || '', description: (d.description || '').slice(0, 300), symbol: d.symbol || '', accent: d.accent || '' }),
      show: d.show,
      ...(m.length ? { media: m } : {}),
      ...keep({ updatedAt: d.updatedAt || '', publishedAt: d.publishedAt || '' }),
    };
  }

  return { BLOCKS, cleanBlocks, cleanDoc, summaryOf, DEFAULT_SHOW, href };
}

// Every library file a page uses.
export function mediaOf(d) {
  const out = new Set();
  JSON.stringify(d, (k, v) => { if (typeof v === 'string') { if ((k === 'media' || k === 'image' || k === 'cover') && MEDIA_ID.test(v)) out.add(v); else if (k === 'symbol' && v.startsWith('media:')) out.add(v.slice(6)); } return v; });
  return [...out].sort();
}

// ── The shape of the house ────────────────────────────────────
// nodes: summaries, in order. builtin: Map(key → { path, name }) of the rooms made in code.
// Returns Map(id → address), leaving out anything whose parent is not there.
export function pathsOf(nodes, builtin) {
  const by = new Map(nodes.map((n) => [n.id, n]));
  const out = new Map();
  const walk = (n, trail) => {
    if (out.has(n.id)) return out.get(n.id);
    if (trail.has(n.id) || trail.size >= MAX_DEPTH) return null;
    let base = '/';
    if (n.parent?.startsWith('room:')) base = builtin.get(n.parent.slice(5))?.path || null;
    else if (n.parent) { const p = by.get(n.parent); base = p ? walk(p, new Set([...trail, n.id])) : null; }
    if (!base || !n.slug) return null;
    const path = `${base}${n.slug}/`;
    out.set(n.id, path);
    return path;
  };
  for (const n of nodes) walk(n, new Set());
  return out;
}

export const childrenOf = (nodes, parent) => nodes.filter((n) => (n.parent || '') === parent);
export function descendantsOf(nodes, id) {
  const out = [], queue = [id], seen = new Set([id]);
  while (queue.length) { const p = queue.shift(); for (const n of nodes) if (n.parent === p && !seen.has(n.id)) { seen.add(n.id); out.push(n); queue.push(n.id); } }
  return out;
}

// Can a visitor find this page by wandering, or only by knowing its address?
export function isListed(n, nodes, depth = 0) {
  if (!n || depth > MAX_DEPTH) return false;
  const s = n.show || {};
  if (s.rooms || s.explore || s.menu || s.observatory) return true;
  if (!s.parent || !n.parent) return false;
  if (n.parent.startsWith('room:')) return true;
  return isListed(nodes.find((x) => x.id === n.parent), nodes, depth + 1);
}

// Everything wrong with a tree, in plain words. reserved: Set of addresses the site already uses.
export function treeProblems(nodes, builtin, reserved = new Set()) {
  const problems = [];
  const by = new Map(nodes.map((n) => [n.id, n]));
  const paths = pathsOf(nodes, builtin);
  const taken = new Map();
  for (const n of nodes) {
    const label = `“${n.title || n.id}”`;
    if (!n.title) problems.push(`${label}: needs a name`);
    if (!SLUG.test(n.slug || '')) { problems.push(`${label}: needs a web address (lowercase letters, numbers and dashes)`); continue; }
    if (n.type === 'page' && !n.parent) { problems.push(`${label}: choose the room this page belongs in`); continue; }
    if (n.parent?.startsWith('room:') && !builtin.has(n.parent.slice(5))) { problems.push(`${label}: the room it was in cannot hold pages; choose another room`); continue; }
    if (n.parent && !n.parent.startsWith('room:') && !by.has(n.parent)) { problems.push(`${label}: the room it belongs in is not here`); continue; }
    if (n.parent && by.get(n.parent)?.type === 'page' && n.type === 'room') { problems.push(`${label}: a room cannot be inside a page`); continue; }
    const p = paths.get(n.id);
    if (!p) { problems.push(`${label}: rooms can be nested ${MAX_DEPTH} deep at most, and never inside themselves`); continue; }
    if (!n.parent && RESERVED.includes(n.slug)) problems.push(`${label}: the address ${p} is reserved by the website; choose another`);
    else if (reserved.has(p)) problems.push(`${label}: the address ${p} is already used by another part of the website; choose another`);
    if (taken.has(p)) problems.push(`${label}: the address ${p} is already used by “${taken.get(p)}”; choose another`);
    taken.set(p, n.title || n.id);
  }
  return problems;
}

// ── Colour: her accent, lightened until it can be read on the dark walls (WCAG AA) ──
const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
export function readableAccent(hex) {
  if (!cleanAccent(hex)) return '';
  let [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const dark = lum(30, 27, 37); // the lightest panel colour behind text
  for (let i = 0; i < 40 && (lum(r, g, b) + 0.05) / (dark + 0.05) < 4.6; i++) [r, g, b] = [r, g, b].map((v) => Math.round(v + (255 - v) * 0.08 + 0.5)).map((v) => Math.min(255, v));
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}
