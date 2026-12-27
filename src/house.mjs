// ─────────────────────────────────────────────────────────────
// THE HOUSE BUILDER — turns the published rooms and pages (src/data/house.mjs) into pages of
// the site, and fits them into everything that already exists. Nothing here names a room.
// ─────────────────────────────────────────────────────────────
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { abs, esc, url, env, pageHero, support, ver } from './lib.mjs';
import { describe } from './journal.mjs';
import { houseBody, describeDoc } from './house-render.mjs';
import * as house from './data/house.mjs';
import { nav } from './data/site.mjs';

const near = (n) => {
  const sib = house.insideOf(n.parent || '-');
  const i = sib.findIndex((x) => x.id === n.id);
  return i < 0 ? {} : { prev: sib[i - 1] || null, next: sib[i + 1] || null };
};
const idOf = (link) => String(link || '').match(/^house:(ND-H-\d+)$/)?.[1];

export function contextFor(n) {
  return {
    path: house.paths.get(n.id),
    media: house.houseMedia,
    href: (l) => { const id = idOf(l); return id ? house.paths.get(id) || '' : l || ''; },
    titleOf: (l) => { const id = idOf(l); return id ? house.byId.get(id)?.title || '' : house.nameAt(String(l || '').replace(/[?#].*$/, '')); },
    parent: house.parentOf(n),
    children: house.insideOf(n.id),
    siblings: n.show?.parent ? near(n) : {},
  };
}

// `others`: the pages of the rest of the site, so titles and descriptions never repeat.
export function housePages(others = []) {
  const titles = new Set(others.map((p) => p.title)), descs = new Set(others.map((p) => p.description));
  const pages = house.nodes.map((n) => {
    const d = house.docs.get(n.id), ctx = contextFor(n), hidden = !house.listed(n);
    let title = d.seoTitle || (ctx.parent ? `${d.title} · ${ctx.parent.title}` : d.title);
    if (titles.has(title)) title = `${title} (${ctx.path.split('/').filter(Boolean).join(' / ')})`;
    titles.add(title);
    let description = describe(describeDoc(d), `${d.title}: ${d.type === 'room' ? 'a room in the house of Nola Drift' : `a page in ${ctx.parent?.title || 'the house'}`}, home of haunted comfort music and The Low Way.`);
    if (descs.has(description)) description = describe(`${d.title} (${ctx.path}): ${description}`, 'From the house of Nola Drift.');
    descs.add(description);
    const img = house.houseMedia.get(d.image);
    const jpg = img?.files?.['.jpg'] ? img.base + '.jpg' : img?.files?.['.png'] ? img.base + '.png' : null;
    return {
      path: ctx.path,
      sources: [`src/data/house/pages/${n.id}.json`, 'src/house-render.mjs'],
      lastmod: (d.updatedAt || d.publishedAt || '').slice(0, 10) || undefined,
      title,
      ogTitle: d.seoTitle || d.title,
      crumb: d.title,
      description,
      ...(jpg ? { image: jpg, imageAlt: d.imageAlt || img.alt || d.title } : {}),
      noindex: hidden, noSitemap: hidden,
      dataLayer: { content_group: 'house', house_page_id: n.id },
      bodyClass: 'house-page',
      threads: false,
      body: houseBody(d, ctx),
      house: n.id,
    };
  });
  const forward = house.forwards.map((r) => ({
    path: r.from,
    title: `${r.title} (moved)`,
    description: `This page has a new address in the house of Nola Drift: ${r.title}.`,
    forwardTo: abs(r.to),
    noSitemap: true,
    threads: false,
    head: `<meta http-equiv="refresh" content="0; url=${esc(abs(r.to))}">
<script>location.replace(${JSON.stringify(abs(r.to))} + location.search + location.hash)</script>`,
    body: pageHero({ eyebrow: 'the house', title: 'This room has moved', lede: `<a href="${url(r.to)}">Continue to “${esc(r.title)}” →</a>`, motif: false }),
    house: true,
  }));
  return [...pages, ...forward];
}

// Refuses a room whose address anything else already uses (a page, or a file in public/).
export function checkConflicts(pages, dist) {
  const mine = pages.filter((p) => p.house), others = new Set(pages.filter((p) => !p.house).map((p) => p.path));
  for (const p of mine) if (others.has(p.path) || existsSync(join(dist, p.path))) throw new Error(`house: ${p.path} (${p.crumb || p.title}) is already used by another part of the website. Change its web address in the House Builder.`);
}

// Links follow her pages. A link anywhere on the site to an address that has moved goes straight
// to the new one; a link to a page she has taken down becomes plain words. On her own pages the
// same is done for any address that leads nowhere, so a link can never stop the site updating.
export function linkFixer(pages, dist) {
  const moved = new Map(house.forwards.map((r) => [r.from, r.to]));
  const gone = new Set(house.retired.filter((p) => !moved.has(p) && !pages.some((x) => x.path === p)));
  const routes = new Map(pages.map((p) => [p.path, p]));
  const isFile = (p) => { try { const f = join(dist, decodeURIComponent(p)); return existsSync(f) && (statSync(f).isFile() || existsSync(join(f, 'index.html'))); } catch { return false; } };
  const base = env.base.replace(/\/$/, '');
  return (html, page) => {
    if (page.forwardTo || (!page.house && !moved.size && !gone.size)) return html;
    const ids = page.house ? new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])) : null;
    return html.replace(/(<a\b[^>]*?)\shref="([^"]*)"/g, (all, head, href) => {
      if (page.house && href.startsWith('#')) return href === '#' || ids.has(href.slice(1)) ? all : head;
      if (!href.startsWith('/') || (base && !href.startsWith(base + '/'))) return page.house && /\.mp3(?:[?#]|$)/i.test(href) && href.startsWith(env.siteUrl) ? head : all;
      const [, p0, tail] = href.slice(base.length).match(/^([^?#]*)(.*)$/);
      const p = /\/$|\.[a-z0-9]{2,5}$/i.test(p0) ? p0 : p0 + '/';
      if (moved.has(p)) return `${head} href="${base}${moved.get(p)}${tail}"`;
      if (gone.has(p)) return head;
      if (!page.house) return all;
      if (/\.mp3$/i.test(p)) return head; // music is for listening only
      const r = routes.get(p);
      if (r?.forwardTo) return `${head} href="${esc(r.forwardTo)}"`;
      return r || isFile(p) ? (p === p0 ? all : `${head} href="${base}${p}${tail}"`) : head;
    });
  };
}

// ── The Observatory ──────────────────────────────────────────
// It is built in its own repository and copied in ready-made, so its rooms are added to the
// finished copy: menu entries on every one of its pages, and a star on the map for each room or
// page she chose to put there. The Observatory's own files are never edited.
export function dressObservatory(dist) {
  const root = join(dist, 'observatory');
  const explore = house.shown('explore'), menu = house.shown('menu'), stars = house.nodes.filter((n) => n.show?.observatory);
  if (!existsSync(join(root, 'index.html')) || (!explore.length && !menu.length && !stars.length)) return 0;
  const li = (n, note) => `<li><a href="${url(n.path)}">${esc(n.title)}${note ? `<span class="nav-note">${esc(note)}</span>` : ''}</a></li>`;
  (function walk(dir) {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      if (!p.endsWith('.html')) continue;
      let h = readFileSync(p, 'utf8');
      if (explore.length) h = h.replace(/(<ul class="nav-sub" aria-label="Explore the Drift">[\s\S]*?)(<\/ul>)/, (_, a, b) => a + explore.map((n) => li(n, navNote(n))).join('') + b);
      if (menu.length) h = h.replace(/(<li><a href="[^"]*\/contact\/"[^>]*>Contact<\/a><\/li>)/, (a) => menu.map((n) => li(n)).join('') + a);
      writeFileSync(p, h);
    }
  })(root);
  if (!stars.length) return 0;
  const COLOR = '#d7a6c4', cat = 'rooms';
  const file = join(root, 'data', 'observatory.json');
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const sid = (id) => 'room-' + id.toLowerCase();
  const on = new Set(stars.map((n) => n.id));
  const threads = (n) => [
    ...(on.has(n.parent) ? [{ id: sid(n.parent), label: 'is found inside', note: `It lives in ${house.byId.get(n.parent).title}.` }] : []),
    ...stars.filter((x) => x.parent === n.id).map((x) => ({ id: sid(x.id), label: 'opens onto', note: `${x.title} is inside it.` })),
  ];
  const short = (n) => n.description || n.subtitle || (n.type === 'room' ? 'A room in the house.' : 'A page in the house.');
  data.categories.push({ id: cat, label: 'Room', plural: 'The Rooms', color: COLOR, symbol: 'circle' });
  for (const n of stars) data.entries.push({ id: sid(n.id), title: n.title, category: cat, short: short(n), url: url(house.paths.get(n.id)), tags: [], featured: n.type === 'room', status: 'published', updated: (n.publishedAt || n.updatedAt).slice(0, 10), threads: threads(n), search: `${n.title} ${short(n)} room`.toLowerCase() });
  for (const n of stars) if (on.has(n.parent)) data.edges.push([sid(n.parent), sid(n.id), 'opens onto']);
  writeFileSync(file, JSON.stringify(data));
  const page = join(root, 'index.html');
  let h = readFileSync(page, 'utf8');
  h = h.replace('</head>', `<style>.obs-glyph-rooms,.obs-cat-rooms{--c:${COLOR}}.obs-glyph-rooms{border-radius:50% 50% 0 0}</style>\n</head>`)
    .replace(/(name="obs-data" content="[^"?]*)(\??)([^"]*)"/, (_, a, q, r) => `${a}?${r ? r + '&amp;' : ''}rooms=${stars.map((n) => n.updatedAt).sort().pop().replace(/\D/g, '')}"`)
    .replace(/(<div class="obs-filters"[\s\S]*?)(\s*<\/div>)/, (_, a, b) => `${a}<button type="button" class="obs-chip obs-cat-${cat}" data-filter="${cat}" aria-pressed="true"><span class="obs-glyph obs-glyph-${cat}" aria-hidden="true"></span>Rooms <span class="obs-count">${stars.length}</span></button>${b}`)
    .replace(/Constellation of \d+ Observatory entries/, `Constellation of ${data.entries.length} Observatory entries`)
    .replace(/(<ul class="obs-ix-list">(?:(?!<\/section>)[\s\S])*<\/ul>\s*<\/section>)(\s*<\/section>)/, (_, a, b) => `${a}
          <section class="obs-ix-group" data-cat="${cat}" aria-labelledby="ix-${cat}">
            <h3 class="obs-ix-head" id="ix-${cat}"><span class="obs-glyph obs-glyph-${cat}" aria-hidden="true"></span>The Rooms</h3>
            <ul class="obs-ix-list">${stars.map((n) => `
            <li class="obs-ix-item" data-id="${sid(n.id)}" data-cat="${cat}"><h4 class="obs-ix-title"><a href="${url(house.paths.get(n.id))}">${esc(n.title)}</a></h4><p class="obs-ix-text">${esc(short(n))}</p></li>`).join('')}
            </ul>
          </section>${b}`);
  if (!h.includes(`id="ix-${cat}"`) || !h.includes(`data-filter="${cat}"`)) throw new Error('house: the Observatory page has changed shape, so rooms could not be added to its map (src/house.mjs, dressObservatory).');
  writeFileSync(page, h);
  return stars.length;
}
// The Observatory's pages carry the menu they were built with: rooms that joined Explore the Drift
// since then are added to it, so every room can be reached from there too.
export function menuObservatory(dist) {
  const root = join(dist, 'observatory');
  if (!existsSync(root)) return;
  const items = nav.find((n) => n.id === 'explore').items;
  (function walk(dir) {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      if (!p.endsWith('.html')) continue;
      const h = readFileSync(p, 'utf8');
      const out = h.replace(/(<ul class="nav-sub" aria-label="Explore the Drift">)([\s\S]*?)(<\/ul>)/, (_, a, list, b) => a + list + items.filter((n) => !list.includes(`href="${n.href ? esc(n.href) : url(n.path)}"`)).map((n) => `<li><a href="${n.href ? esc(n.href) : url(n.path)}">${esc(n.label)}<span class="nav-note">${esc(n.note || '')}</span></a></li>`).join('') + b);
      if (out !== h) writeFileSync(p, out);
    }
  })(root);
}
// The support button on the Observatory's ready-made pages, with the current stylesheet.
export function supportObservatory(dist) {
  const root = join(dist, 'observatory');
  if (!existsSync(root)) return;
  (function walk(dir) {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      if (!p.endsWith('.html')) continue;
      const h = readFileSync(p, 'utf8');
      if (!h.includes('class="support"') && h.includes('<footer class="footer">')) writeFileSync(p, h.replace('<footer class="footer">', () => `${support()}\n<footer class="footer">`).replace(/(\/css\/site\.css)\?v=[0-9a-f]+/, `$1?v=${ver('/css/site.css')}`));
    }
  })(root);
}
export const navNote = (n) => { const s = n.subtitle || ''; return s.length <= 34 ? s : ''; };
