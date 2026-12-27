// Validate the built site: every internal link, image, script and stylesheet must exist,
// every page needs a title, description and canonical, and no page may use an id twice,
// and every count on the site has to agree with src/data/stats.mjs.
// Run after `npm run build`:  npm run check
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const base = ('/' + (process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '') + '/').replace(/\/+/g, '/');
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(f) && files.push(p); } })(dist);

const problems = [];
const exists = (urlPath) => {
  let p = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  if (!p.startsWith(base)) return false;
  p = join(dist, p.slice(base.length));
  return existsSync(p) && (statSync(p).isFile() || existsSync(join(p, 'index.html')));
};

for (const f of files) {
  const html = readFileSync(f, 'utf8');
  const rel = relative(dist, f);
  const isStub = /http-equiv="refresh"/.test(html);
  if (!isStub) {
    if (!/<title>[^<]+<\/title>/.test(html)) problems.push(`${rel}: missing <title>`);
    if (!/<meta name="description" content="[^"]+"/.test(html)) problems.push(`${rel}: missing description`);
    if (!/<link rel="canonical"/.test(html)) problems.push(`${rel}: missing canonical`);
    if (!/<html lang="en"/.test(html)) problems.push(`${rel}: missing lang`);
  }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) problems.push(`${rel}: duplicate ids ${[...new Set(dup)].join(', ')}`);
  const refs = [
    ...[...html.matchAll(/\s(?:href|src|data-deck)="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])),
  ];
  for (const r of refs) {
    if (/^(https?:|mailto:|data:|#|javascript:)/.test(r) || r.includes('${')) continue;
    if (r.startsWith('/') && !exists(r)) problems.push(`${rel}: broken ${r}`);
  }
  // in-page anchors
  for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(m[1])) problems.push(`${rel}: missing anchor #${m[1]}`);
  // images need alt
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) problems.push(`${rel}: <img> without alt`);
}

// ── Google Tag Manager: every page carries the one container exactly once ──
// Script in <head>, noscript iframe immediately after <body>, no other container or
// Analytics tag. Redirect stubs are left out on purpose (tagging them would count a visit
// twice), and so is Google's site-verification file, which must stay as issued.
{
  const GTM = 'GTM-NVW5WT8J';
  let tagged = 0;
  for (const f of files) {
    const html = readFileSync(f, 'utf8'), rel = relative(dist, f);
    if (/http-equiv="refresh"/.test(html)) continue;
    const scripts = html.match(/googletagmanager\.com\/gtm\.js\?id=/g) || [];
    const iframes = html.match(/googletagmanager\.com\/ns\.html\?id=/g) || [];
    const ids = [...new Set([...html.matchAll(/\b(GTM-[A-Z0-9]+|G-[A-Z0-9]{6,}|UA-\d{4,}-\d+|AW-\d+)\b/g)].map((m) => m[1]))];
    if (scripts.length !== 1) problems.push(`${rel}: Google Tag Manager script appears ${scripts.length} times (needs exactly 1)`);
    if (iframes.length !== 1) problems.push(`${rel}: Google Tag Manager noscript appears ${iframes.length} times (needs exactly 1)`);
    if (ids.some((id) => id !== GTM)) problems.push(`${rel}: unexpected tag id ${ids.filter((id) => id !== GTM).join(', ')} (only ${GTM} belongs here)`);
    if (/googletagmanager\.com\/gtag\/js|gtag\('config'/.test(html)) problems.push(`${rel}: a direct gtag.js Analytics tag (Analytics belongs inside the GTM container)`);
    const cDefault = html.indexOf("gtag('consent','default'"), gStart = html.indexOf("'dataLayer','" + GTM + "'");
    if (cDefault < 0 || cDefault > gStart) problems.push(`${rel}: consent defaults must come before the GTM script`);
    if (!/\/js\/consent\.js\?v=/.test(html)) problems.push(`${rel}: missing the privacy-choices banner (/js/consent.js)`);
    const head = html.slice(0, html.indexOf('</head>'));
    if (!head.includes(`'dataLayer','${GTM}'`)) problems.push(`${rel}: the GTM script is not in <head>`);
    if (!new RegExp(`<body[^>]*>\\s*(<!--[^>]*-->\\s*)?<noscript><iframe src="https://www\\.googletagmanager\\.com/ns\\.html\\?id=${GTM}"`).test(html)) problems.push(`${rel}: the GTM noscript is not immediately after <body>`);
    tagged++;
  }
  console.log(`google tag manager: ${GTM} once on each of ${tagged} pages (consent defaults first, head script, noscript after <body>, privacy banner)`);
}

// ── The Viewing Room: every page with a video has its counter exactly once, no other page has it, and
//    videos.json names every video on the pages people can find ──
{
  const { hasVideo } = await import('../src/viewing.mjs');
  const listed = new Set(JSON.parse(readFileSync(join(dist, 'videos.json'), 'utf8')).videos.map((v) => v.id));
  let n = 0;
  for (const f of files) {
    const html = readFileSync(f, 'utf8'), rel = f.slice(dist.length), k = (html.match(/\/js\/viewing\.js\?v=/g) || []).length, want = hasVideo(html) ? 1 : 0;
    if (html.includes('gtm.js?id=') && k !== want) problems.push(`${rel}: the Viewing Room's script appears ${k} times (needs ${want})`);
    n += k;
    if (want && k && !/content="[^"]*noindex/.test(html)) for (const m of html.matchAll(/<source src="[^"]*?(\/video\/[^"#?]+)/g)) if (!listed.has(m[1])) problems.push(`${rel}: ${m[1]} is not in videos.json`);
  }
  console.log(`viewing room: ${listed.size} videos listed, counter on ${n} pages`);
}

// ── Search and sharing: unique titles/descriptions, valid structured data, sharing images ──
const seenTitle = new Map(), seenDesc = new Map();
const meta = (html, attr, name) => (html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`)) || [])[1];
for (const f of files) {
  const html = readFileSync(f, 'utf8'), rel = relative(dist, f);
  if (/http-equiv="refresh"/.test(html) || /name="robots" content="noindex/.test(html)) continue;
  const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1], desc = meta(html, 'name', 'description');
  if (seenTitle.has(title)) problems.push(`${rel}: same <title> as ${seenTitle.get(title)}`); else seenTitle.set(title, rel);
  if (seenDesc.has(desc)) problems.push(`${rel}: same description as ${seenDesc.get(desc)}`); else seenDesc.set(desc, rel);
  if (desc && (desc.length < 50 || desc.length > 300)) problems.push(`${rel}: description is ${desc.length} characters (aim for 50–300)`);
  const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || '';
  if (!/^https:\/\//.test(canon)) problems.push(`${rel}: canonical is not an absolute https URL`);
  if (meta(html, 'property', 'og:url') !== canon) problems.push(`${rel}: og:url differs from canonical`);
  for (const k of ['og:title', 'og:description', 'og:image', 'og:image:alt']) if (!meta(html, 'property', k)) problems.push(`${rel}: missing ${k}`);
  for (const k of ['twitter:card', 'twitter:title', 'twitter:image']) if (!meta(html, 'name', k)) problems.push(`${rel}: missing ${k}`);
  const img = meta(html, 'property', 'og:image') || '';
  if (!/^https:\/\//.test(img)) problems.push(`${rel}: og:image is not an absolute https URL`);
  else { const path = new URL(img).pathname; if (!exists(path)) problems.push(`${rel}: og:image ${path} does not exist`); }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let j; try { j = JSON.parse(m[1]); } catch { problems.push(`${rel}: structured data is not valid JSON`); continue; }
    const walk = (o) => { if (!o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if ((k === 'image' || k === 'url' || k === 'item' || k === 'contentUrl') && typeof v === 'string' && !/^https:\/\//.test(v)) problems.push(`${rel}: structured data ${k} "${v}" is not an absolute https URL`); walk(v); } };
    walk(j);
  }
}
// ── Indexing: what Google may index, and how each page says so ──
// Three kinds of page, and each must say exactly one thing:
//   indexable   → no noindex, canonical is its own address, listed in the sitemap, linked from another page
//   forwarding  → meta refresh to its new home, canonical = that same destination, no noindex, not in the sitemap
//   never found → noindex, only the pages on NOINDEX_OK (add one there on purpose, never by accident)
// (The Observatory's pages are built in their own repository; they are checked here the same way.)
const { hiddenPaths, paths: housePaths } = await import('../src/data/house.mjs');
// …and rooms she keeps hidden (House Builder → Where it appears): only their address finds them
const NOINDEX_OK = ['404.html', ...hiddenPaths.map((p) => p.slice(1) + 'index.html')];
const indexing = { indexable: new Map(), forwarding: 0 };
{
  const preview = /Disallow: \/\s*$/m.test(existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : '');
  const canonOwners = new Map();
  const inbound = new Map();
  const forwards = new Set();
  const linkers = new Map(); // target path → pages linking to it
  for (const f of files) {
    const html = readFileSync(f, 'utf8'), rel = relative(dist, f);
    const ownPath = base + rel.replace(/(^|\/)index\.html$/, '$1');
    const robots = (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || '';
    const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || '';
    const refresh = (html.match(/http-equiv="refresh" content="\d+;\s*url=([^"]+)"/) || [])[1];
    const noindex = /noindex/i.test(robots);
    if (refresh) forwards.add(ownPath);
    for (const m of html.matchAll(/\shref="([^"#?]+)[^"]*"/g)) {
      const t = m[1].replace(/index\.html$/, '');
      if (t.startsWith(base) && t !== ownPath) { inbound.set(t, (inbound.get(t) || 0) + 1); if (!refresh) (linkers.get(t) || linkers.set(t, new Set()).get(t)).add(rel); }
    }
    if (refresh) {
      indexing.forwarding++;
      const dest = refresh.replace(/&amp;/g, '&');
      if (noindex) problems.push(`${rel}: forwarding page is marked noindex (that hides the redirect from Google; remove it)`);
      if (canon.replace(/&amp;/g, '&') !== dest) problems.push(`${rel}: forwarding page's canonical (${canon || 'none'}) should be its destination ${dest}`);
      continue;
    }
    if (noindex) {
      if (!preview && !NOINDEX_OK.includes(rel)) problems.push(`${rel}: marked noindex, so Google will leave it out. If that's on purpose, add it to NOINDEX_OK in scripts/check.mjs`);
      continue;
    }
    if (!canon) continue; // already reported above
    let cPath; try { cPath = new URL(canon).pathname; } catch { problems.push(`${rel}: canonical "${canon}" is not a URL`); continue; }
    if (cPath !== ownPath) problems.push(`${rel}: canonical points at ${canon}, not at this page (copied template?)`);
    if (!/\/$|\.html$/.test(cPath)) problems.push(`${rel}: canonical ${canon} has no trailing slash`);
    if (canonOwners.has(canon)) problems.push(`${rel}: same canonical as ${canonOwners.get(canon)}`); else canonOwners.set(canon, rel);
    indexing.indexable.set(ownPath, { rel, canon });
  }
  // Internal links should go straight to a page, not through a forwarding page.
  for (const fp of forwards) for (const r of linkers.get(fp) || []) problems.push(`${r}: links to ${fp}, which only forwards elsewhere; link to the destination instead`);
  // Orphans: an indexable page nothing links to is hard for Google (and people) to find.
  for (const [path, { rel }] of indexing.indexable) if (path !== base && !inbound.get(path)) problems.push(`${rel}: no other page links here (orphan page)`);
  const smLocs = new Set([...(existsSync(join(dist, 'sitemap.xml')) ? readFileSync(join(dist, 'sitemap.xml'), 'utf8') : '').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  for (const [, { rel, canon }] of indexing.indexable) if (!smLocs.has(canon)) problems.push(`${rel}: indexable but missing from sitemap.xml (or its sitemap URL differs from its canonical ${canon})`);
  console.log(`indexing: ${indexing.indexable.size} indexable pages, each self-canonical, linked and in the sitemap · ${indexing.forwarding} forwarding pages point canonical at their destination · noindex only on 404.html${hiddenPaths.length ? ` and ${hiddenPaths.length} hidden room${hiddenPaths.length === 1 ? '' : 's'}` : ''}`);
}

// sitemap: every URL is a real, indexable page on this site (a github.io preview is noindex as a whole)
const previewBuild = /Disallow: \/\s*$/m.test(existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : '');
const sm = existsSync(join(dist, 'sitemap.xml')) ? readFileSync(join(dist, 'sitemap.xml'), 'utf8') : '';
if (!/^<\?xml[^>]*\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">[\s\S]*<\/urlset>\s*$/.test(sm)) problems.push('sitemap.xml is missing or malformed');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (new Set(locs).size !== locs.length) problems.push('sitemap.xml lists a URL twice');
for (const l of locs) {
  if (!/^https:\/\//.test(l)) { problems.push(`sitemap: ${l} is not https`); continue; }
  const path = new URL(l).pathname;
  if (!exists(path)) problems.push(`sitemap: ${l} does not exist`);
  else { const h = readFileSync(join(dist, path.slice(base.length), path.endsWith('/') ? 'index.html' : ''), 'utf8'); if (/noindex/.test(h) && !previewBuild) problems.push(`sitemap: ${l} is marked noindex`); if (/http-equiv="refresh"/.test(h)) problems.push(`sitemap: ${l} is a forwarding page`); const c = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1]; if (c && c !== l) problems.push(`sitemap: ${l} has canonical ${c}`); }
}
for (const m of sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) if (!/^\d{4}-\d{2}-\d{2}$/.test(m[1])) problems.push(`sitemap: bad lastmod ${m[1]}`);
const robots = existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : '';
if (!/User-agent: \*/.test(robots)) problems.push('robots.txt is missing');
if (/Disallow: \/(css|js|images|fonts|audio)/.test(robots)) problems.push('robots.txt blocks site assets');
if (!previewBuild && !/^Sitemap: https:\/\/\S+\/sitemap\.xml$/m.test(robots)) problems.push('robots.txt does not point at the sitemap');
if (!previewBuild && /^Disallow: \/\s*$/m.test(robots)) problems.push('robots.txt blocks the whole site');

// ── Counts: no page may state a number that disagrees with the shared statistics ──
const { hubStats, musicStats, tarotStats } = await import('../src/data/stats.mjs');
const { releases } = await import('../src/data/releases.mjs');
const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const num = (w) => (/^\d+$/.test(w) ? +w : W.indexOf(w.toLowerCase()));
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
const NUM = `(\\d+|${W.join('|')})`;
for (const f of files) {
  const rel = relative(dist, f), t = text(readFileSync(f, 'utf8'));
  if ([...housePaths.values()].includes('/' + rel.replace(/index\.html$/, ''))) continue; // her own words, not site figures
  if (hubStats) for (const m of t.matchAll(new RegExp(`\\b${NUM} (?:free )?(?:fx[- ]mic |fx |ep[–-]2350 )?collections\\b`, 'gi')))
    if (num(m[1]) !== hubStats.collections) problems.push(`${rel}: says "${m[0]}" but the FX Mic Hub has ${hubStats.collections} collections`);
  if (tarotStats.cards) for (const m of t.matchAll(new RegExp(`\\b${NUM}[ -]cards?\\b`, 'gi')))
    if (num(m[1]) > 12 && num(m[1]) !== tarotStats.cards) problems.push(`${rel}: says "${m[0]}" but the deck has ${tarotStats.cards} cards`);
}
for (const r of releases) {
  const m = [r.summary, ...[].concat(r.intro || [])].join(' ').match(new RegExp(`\\b${NUM} (?:tracks|pieces|songs)\\b`, 'i'));
  if (m && num(m[1]) !== r.tracks.length) problems.push(`release ${r.slug}: text says "${m[0]}" but it has ${r.tracks.length} tracks`);
}
if (!hubStats) console.warn('warning: src/data/hub-collections.json is missing, so FX Mic Hub counts are left off the site');
const hubSnap = JSON.parse(readFileSync(new URL('../src/data/hub-collections.json', import.meta.url), 'utf8'));
if (hubStats && ['collections', 'packs', 'effects', 'samples'].some((k) => hubSnap.totals[k] !== hubStats[k])) problems.push('src/data/hub-collections.json: totals do not match its own collection list (re-run scripts/sync-hub-stats.mjs)');

// ── What's new: real dates, known categories, links that lead somewhere, the newest three on the threshold ──
const { updates, categories, sortedUpdates } = await import('../src/data/updates.mjs');
for (const u of updates) {
  const where = `updates: "${u.title}"`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(u.date) || Number.isNaN(Date.parse(u.date + 'T12:00:00Z')) || new Date(u.date + 'T12:00:00Z').toISOString().slice(0, 10) !== u.date) problems.push(`${where}: bad date ${u.date}`);
  if (!categories[u.category]) problems.push(`${where}: unknown category ${u.category}`);
  if (!u.title || !u.text || !u.url) problems.push(`${where}: needs a title, text and url`);
  for (const l of u.links || []) if (!l.label || !(/^https:\/\//.test(l.url || '') || exists(base + String(l.url).split('#')[0].replace(/^\//, '')))) problems.push(`${where}: button "${l.label}" leads nowhere (${l.url})`);
  if (u.image && !(existsSync(join(dist, u.image.replace(/^\//, '') + '.jpg')) && existsSync(join(dist, u.image.replace(/^\//, '') + '.webp')))) problems.push(`${where}: image ${u.image} needs .jpg and .webp`);
  if (u.image && !u.alt) problems.push(`${where}: image needs alt text`);
  if (u.url && !/^https:\/\//.test(u.url)) {
    const [path, hash] = u.url.split('#');
    const full = base + path.replace(/^\//, '');
    if (!exists(full)) problems.push(`${where}: link ${u.url} leads nowhere`);
    else if (hash && path !== '/altar/') { const h = readFileSync(join(dist, full.slice(base.length), 'index.html'), 'utf8'); if (!h.includes(`id="${hash}"`)) problems.push(`${where}: ${path} has no #${hash}`); }
  }
}
{
  const home = readFileSync(join(dist, 'index.html'), 'utf8');
  const shown = [...home.matchAll(/<h3 class="wn-title">([^<]+)<\/h3>/g)].map((m) => m[1]);
  const want = sortedUpdates().slice(0, 3).map((u) => u.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  if (JSON.stringify(shown) !== JSON.stringify(want)) problems.push(`index.html: What's new shows ${JSON.stringify(shown)}, expected the three newest ${JSON.stringify(want)}`);
  if (updates.length > 3 && !exists(base + 'updates/')) problems.push('updates/: missing, but the threshold links to it');
}

// ── The Journal: only published entries in the manifest, clean writing, one page each, in the sitemap ──
{
  const { allJournal, journal } = await import('../src/data/journal.mjs');
  const { cleanJournalHtml } = await import('../src/journal-html.mjs');
  const { entryPath } = await import('../src/journal-render.mjs');
  const smap = existsSync(join(dist, 'sitemap.xml')) ? readFileSync(join(dist, 'sitemap.xml'), 'utf8') : '';
  const ids = new Set(), slugs = new Set();
  for (const e of allJournal) {
    const where = `journal ${e.id || '(no id)'}`;
    if (!/^ND-J-\d{3,}$/.test(e.id || '')) problems.push(`${where}: id must look like ND-J-001`);
    else if (Number(e.id.slice(5)) !== e.number) problems.push(`${where}: number ${e.number} does not match its id`);
    if (ids.has(e.id)) problems.push(`${where}: duplicate id`); ids.add(e.id);
    // drafts, unpublished and trashed entries belong in the private vault, never in this public repository
    if (!['published', 'scheduled'].includes(e.status)) problems.push(`${where}: status "${e.status}" must never be in src/data/journal.json (this repository is public)`);
    for (const sl of [e.slug, ...(e.formerSlugs || [])]) { if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(sl || '')) problems.push(`${where}: bad address "${sl}"`); if (slugs.has(sl)) problems.push(`${where}: the address /journal/${sl}/ is used twice`); slugs.add(sl); }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date || '') || new Date(e.date + 'T12:00:00Z').toISOString().slice(0, 10) !== e.date) problems.push(`${where}: bad date ${e.date}`);
    if (!e.title || !e.content) problems.push(`${where}: needs a title and its writing`);
    if (cleanJournalHtml(e.content) !== e.content) problems.push(`${where}: the writing contains markup that is not allowed`);
    if (e.image) { for (const x of ['.jpg', '.webp']) if (!existsSync(join(dist, e.image.replace(/^\//, '') + x))) problems.push(`${where}: featured picture ${e.image}${x} is missing`); if (!e.imageAlt) problems.push(`${where}: the featured picture needs a description`); }
    if (e.socialImage && !existsSync(join(dist, e.socialImage.replace(/^\//, '')))) problems.push(`${where}: sharing picture ${e.socialImage} is missing`);
  }
  for (const e of journal) {
    const path = entryPath(e), file = join(dist, path, 'index.html');
    if (!existsSync(file)) { problems.push(`journal ${e.id}: ${path} was not built`); continue; }
    const h = readFileSync(file, 'utf8');
    if (!smap.includes(`${base.replace(/\/$/, "")}${path}</loc>`)) problems.push(`journal ${e.id}: ${path} is not in the sitemap`);
    if (!h.includes('"@type":"BlogPosting"')) problems.push(`journal ${e.id}: missing BlogPosting structured data`);
    if (!h.includes('<meta property="og:type" content="article">')) problems.push(`journal ${e.id}: og:type should be article`);
    if (!h.includes(`"journal_entry_id":"${e.id}"`)) problems.push(`journal ${e.id}: the page view does not name the entry`);
    if (/noindex/.test(h)) problems.push(`journal ${e.id}: a published entry must be indexable`);
    const ann = updates.filter((u) => u.about === e.id);
    if (ann.length > 1) problems.push(`journal ${e.id}: ${ann.length} What's new announcements (there should be one)`);
    for (const u of ann) if (u.url !== path) problems.push(`journal ${e.id}: its What's new announcement links to ${u.url}, not ${path}`);
  }
  // an announcement about an entry that is not on the site would lead nowhere
  for (const u of updates) if (u.category === 'journal' && u.about && !journal.some((e) => e.id === u.about)) problems.push(`updates: "${u.title}" announces ${u.about}, which is not on the site`);
  if (!existsSync(join(dist, 'journal/index.html'))) problems.push('journal/: missing');
  console.log(`journal: ${journal.length} entr${journal.length === 1 ? 'y' : 'ies'} on the site, each built, indexable, in the sitemap and announced once; nothing private in the public manifest`);
}

// ── The Gallery of the Drift: only published photos in the manifest, every file present, shown in order with its caption ──
{
  const { allGallery, gallery } = await import('../src/data/gallery.mjs');
  const { photoAnchor, smallSize } = await import('../src/gallery-render.mjs');
  const drift = readFileSync(join(dist, 'drift/index.html'), 'utf8');
  const ids = new Set();
  for (const ph of allGallery) {
    const where = `gallery ${ph.id || '(no id)'}`;
    if (!/^ND-G-\d{3,}$/.test(ph.id || '')) problems.push(`${where}: id must look like ND-G-001`);
    if (ids.has(ph.id)) problems.push(`${where}: duplicate id`); ids.add(ph.id);
    // drafts and trashed photographs belong in the private vault, never in this public repository
    if (ph.status !== 'published') problems.push(`${where}: status "${ph.status}" must never be in src/data/gallery.json (this repository is public)`);
    if (!/^\/images\/gallery\/[a-z0-9-]+$/.test(ph.image || '')) problems.push(`${where}: image "${ph.image}" must be /images/gallery/<name> without an ending`);
    if (!(Number.isInteger(ph.width) && Number.isInteger(ph.height) && ph.width > 0 && ph.height > 0)) problems.push(`${where}: needs its width and height`);
    if (!String(ph.caption || '').trim()) problems.push(`${where}: needs its caption`);
    for (const x of ['.jpg', '.webp', '-sm.jpg', '-sm.webp']) if (!existsSync(join(dist, String(ph.image).replace(/^\//, '') + x))) problems.push(`${where}: ${ph.image}${x} is missing`);
  }
  if (!drift.includes('id="gallery"')) problems.push('drift/: the Gallery of the Drift section is missing');
  let at = -1;
  for (const ph of gallery) {
    const i = drift.indexOf(`id="${photoAnchor(ph)}"`);
    if (i < 0) { problems.push(`gallery ${ph.id}: not shown on /drift/`); continue; }
    if (i < at) problems.push(`gallery ${ph.id}: shown out of order on /drift/`);
    at = i;
    const s = smallSize(ph);
    if (!drift.slice(i, i + 3000).includes(`width="${s.w}" height="${s.h}"`)) problems.push(`gallery ${ph.id}: its size is not reserved (the page would jump as it loads)`);
  }
  console.log(`gallery: ${gallery.length} photograph${gallery.length === 1 ? '' : 's'} on /drift/, in order, every size present; nothing private in the public manifest`);
}

// ── The Shrine of the Old Ones: her altar at the top, the founding prayer first, every prayer complete on its own page ──
{
  const { allPrayers, prayers } = await import('../src/data/shrine.mjs');
  const { prayerPath, prayerText, altar } = await import('../src/shrine-render.mjs');
  const room = readFileSync(join(dist, 'shrine/index.html'), 'utf8'), smap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const ids = new Set(), slugs = new Set();
  for (const p of allPrayers) {
    const where = `prayer ${p.id || '(no id)'}`;
    if (!/^ND-P-\d{3,}$/.test(p.id || '')) problems.push(`${where}: id must look like ND-P-001`);
    if (ids.has(p.id)) problems.push(`${where}: duplicate id`); ids.add(p.id);
    if (!['published', 'scheduled'].includes(p.status)) problems.push(`${where}: status "${p.status}" must never be in src/data/shrine.json (this repository is public)`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug || '') || slugs.has(p.slug)) problems.push(`${where}: bad or repeated address "${p.slug}"`); slugs.add(p.slug);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) problems.push(`${where}: bad date ${p.date}`);
    if (!p.title || !String(p.text || '').trim()) problems.push(`${where}: needs a title and its words`);
  }
  if (allPrayers.filter((p) => p.founding).length !== 1 || !prayers[0]?.founding) problems.push('shrine: the founding prayer must be on the site, once, and first');
  if (room.indexOf(`/images${altar.src.slice(7)}.jpg"`) < 0 || room.indexOf('class="sh-altar"') > room.indexOf('data-prayer=')) problems.push('shrine/: her altar photograph must be at the top');
  for (const p of prayers) {
    const f = join(dist, prayerPath(p), 'index.html');
    if (!existsSync(f)) { problems.push(`prayer ${p.id}: ${prayerPath(p)} was not built`); continue; }
    if (!readFileSync(f, 'utf8').includes(prayerText(p))) problems.push(`prayer ${p.id}: its page does not show the whole prayer`);
    if (!room.includes(`id="${p.id.toLowerCase()}"`)) problems.push(`prayer ${p.id}: not in the collection on /shrine/`);
    if (!smap.includes(`${prayerPath(p)}</loc>`)) problems.push(`prayer ${p.id}: not in the sitemap`);
  }
  for (const f of ['index.html', 'drift/index.html', 'observatory/index.html']) if (!readFileSync(join(dist, f), 'utf8').includes(`href="${base}shrine/"`)) problems.push(`${f}: no way into the Shrine`);
  console.log(`shrine: ${prayers.length} prayer${prayers.length === 1 ? '' : 's'}, the founding prayer first, each complete on its own page; her altar at the top; nothing private in the public manifest`);
}

// ── The Altar: every published piece on /altar/, in order, with its words and photographs; no link to one that is gone ──
{
  const { altarManifest, gear } = await import('../src/data/altar.mjs');
  const page = readFileSync(join(dist, 'altar/index.html'), 'utf8');
  const ids = new Set(), slugs = new Set(['tools', 'tools-h', 'inst-h', 'session-h', 'main']);
  for (const g of altarManifest.gear) {
    const where = `gear ${g.id || '(no id)'}`;
    if (!/^ND-A-\d{3,}$/.test(g.id || '') || ids.has(g.id)) problems.push(`${where}: bad or repeated id`); ids.add(g.id);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(g.slug || '') || slugs.has(g.slug)) problems.push(`${where}: bad or repeated address "${g.slug}"`); slugs.add(g.slug);
    if (g.status !== 'published') problems.push(`${where}: status "${g.status}" must never be in src/data/altar.json (this repository is public)`);
    if (!g.title || !g.category) problems.push(`${where}: needs a name and a category`);
  }
  let at = -1;
  for (const g of gear) {
    const i = page.indexOf(`id="${g.slug}" data-gear="${g.id}"`);
    if (i <= at) problems.push(`gear ${g.id}: missing from /altar/, or out of order`);
    at = i;
    for (const p of g.images || []) if (!page.includes(`${p.image}.jpg"`)) problems.push(`gear ${g.id}: ${p.image} is not shown`);
  }
  console.log(`altar: ${gear.length} pieces of gear on /altar/, in order; nothing private in the public manifest`);
}

// ── Music is for listening only: no page may link to an MP3 (so the site never offers one as a download) ──
{
  const { readdirSync, statSync } = await import('node:fs');
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
  const bad = walk(dist).filter((f) => /<a\b[^>]*\bhref="[^"]*\.mp3(?:[?#][^"]*)?"|\bdownload\b[^>]*\.mp3|\.mp3"[^>]*\bdownload\b/i.test(readFileSync(f, 'utf8')));
  for (const f of bad) problems.push(`${f.slice(dist.length)}: links to an MP3; music is listen-only (use the site player, never a link to the file)`);
  console.log(`listen-only: no page links to an MP3 (${bad.length} found)`);
}

// ── Her videos: in dispatches (up to 30 seconds) and in the Journal, each a real MP4 with its still, each placed ──
{
  const { dispatches } = await import('../src/data/dispatches.mjs');
  const { journal } = await import('../src/data/journal.mjs');
  const { filmsIn } = await import('../src/journal-html.mjs');
  const films = [...dispatches.filter((d) => d.video).map((d) => [`dispatch ${d.id}`, d.video, 'dispatches', 'timeline/index.html']), ...journal.flatMap((e) => (e.videos || []).map((v) => [`journal ${e.id}`, v, 'journal', `journal/${e.slug}/index.html`]))];
  for (const [where, v, dir, page] of films) {
    if (!new RegExp(`^/video/${dir}/[a-z0-9-]+$`).test(v.src || '') || !(v.width > 0 && v.height > 0)) { problems.push(`${where}: its video has no proper address or size`); continue; }
    const at = (x) => join(dist, v.src.slice(1) + x);
    if (!existsSync(at('.mp4')) || readFileSync(at('.mp4')).toString('latin1', 4, 8) !== 'ftyp') problems.push(`${where}: ${v.src}.mp4 is missing or not a real MP4`);
    if (!existsSync(at('.jpg')) || readFileSync(at('.jpg'))[0] !== 0xff) problems.push(`${where}: ${v.src}.jpg (its still picture) is missing or not a real JPG`);
    if (dir === 'dispatches' && v.seconds > 31) problems.push(`${where}: a dispatch's video is at most 30 seconds`);
    if (!readFileSync(join(dist, page), 'utf8').includes(`${v.src}.mp4"`)) problems.push(`${where}: its video is not on the page`);
  }
  for (const e of journal) for (const n of filmsIn(e.content)) if (!(e.videos || []).some((v) => v.src === '/video/journal/' + n)) problems.push(`journal ${e.id}: the writing has a place for a video (${n}) that is not there`);
  console.log(`videos: ${films.length} in dispatches and the Journal, each a real MP4 with its still`);
}

// ── The OP-1 Archive: every file is the original, every listing leads somewhere, only SAMMIBABE's page ──
problems.push(...await (await import('./op1-check.mjs')).op1Check(dist, base));

// ── The support button: once on every page a visitor can stay on ──
{
  let n = 0;
  for (const f of files) { const h = readFileSync(f, 'utf8'); if (/http-equiv="refresh"/.test(h)) continue; const k = (h.match(/class="support-btn"/g) || []).length; if ((h.match(/class="support-pay-btn"/g) || []).length !== 1 || (h.match(/js\/support\.js/g) || []).length !== 1) problems.push(`${relative(dist, f)}: needs the PayPal button and its script exactly once`); if (k !== 1) problems.push(`${relative(dist, f)}: the support button appears ${k} times (needs exactly 1)`); n++; }
  console.log(`support: the Buy Me a Coffee button once on each of ${n} pages`);
}

// ── The House Builder: every published room and page built, reachable as she chose, files present ──
problems.push(...await (await import('./house-check.mjs')).houseCheck(dist, base));

// ── Dispatches from the Drift: only published posts in the manifest, the newest on the threshold, every post on /timeline/ in order ──
{
  const { allDispatches, dispatches } = await import('../src/data/dispatches.mjs');
  const { postAnchor, smallSize, dispatchTextHtml } = await import('../src/dispatches-render.mjs');
  const gate = readFileSync(join(dist, 'index.html'), 'utf8');
  const tlFile = join(dist, 'timeline/index.html');
  const tl = existsSync(tlFile) ? readFileSync(tlFile, 'utf8') : '';
  if (!tl) problems.push('timeline/: missing');
  const ids = new Set();
  for (const d of allDispatches) {
    const where = `dispatch ${d.id || '(no id)'}`;
    if (!/^ND-D-\d{3,}$/.test(d.id || '')) problems.push(`${where}: id must look like ND-D-001`);
    if (ids.has(d.id)) problems.push(`${where}: duplicate id`); ids.add(d.id);
    if (d.status !== 'published') problems.push(`${where}: status "${d.status}" must never be in src/data/dispatches.json (this repository is public)`);
    if (!(d.publishedAt && !isNaN(Date.parse(d.publishedAt)))) problems.push(`${where}: needs its publishedAt time`);
    if ((d.images || []).length > 10) problems.push(`${where}: at most ten photographs`);
    for (const p of d.images || []) {
      if (!/^\/images\/dispatches\/[a-z0-9-]+$/.test(p.image || '')) problems.push(`${where}: image "${p.image}" must be /images/dispatches/<name> without an ending`);
      if (!(Number.isInteger(p.width) && Number.isInteger(p.height) && p.width > 0 && p.height > 0)) problems.push(`${where}: a photograph needs its width and height`);
      for (const x of ['.jpg', '.webp', '-sm.jpg', '-sm.webp']) if (!existsSync(join(dist, String(p.image).replace(/^\//, '') + x))) problems.push(`${where}: ${p.image}${x} is missing`);
    }
  }
  // the threshold: the section sits above What's new and shows the newest post, whole
  const ds = gate.indexOf('id="dispatches"'), wn = gate.indexOf('class="whatsnew"');
  if (ds < 0) problems.push('/: the Dispatches from the Drift section is missing');
  else if (wn >= 0 && ds > wn) problems.push('/: Dispatches from the Drift must come before What’s new in the drift');
  if (!gate.includes(`href="${base}timeline/"`)) problems.push('/: no link to the Timeline');
  // the Facebook invitation: once, directly beneath the dispatches, and nowhere else
  const fb = gate.indexOf('class="fb-invite"');
  if (fb < ds || (wn >= 0 && fb > wn) || gate.split('class="fb-invite"').length !== 2) problems.push('/: the Facebook invitation must appear once, between Dispatches from the Drift and What’s new');
  if (tl.includes('class="fb-invite"')) problems.push('timeline: the Facebook invitation belongs only on the threshold');
  // Live on Twitch: once, directly beneath "Now playing in the drift"
  const tw = gate.indexOf('class="tw-live"'), gm = gate.indexOf('class="gate-music"'), wh = gate.indexOf('class="whispers"');
  if (tw < 0 || tw < gm || (wh >= 0 && tw > wh) || gate.split('class="tw-live"').length !== 2) problems.push('/: Live on Twitch must appear once, directly beneath Now playing in the drift');
  if (dispatches[0]) {
    if (!gate.includes(`id="${postAnchor(dispatches[0])}"`)) problems.push(`/: the newest dispatch ${dispatches[0].id} is not shown`);
    if (dispatches[0].text && !gate.includes(dispatchTextHtml(dispatches[0].text))) problems.push(`/: the words of ${dispatches[0].id} are not all there`);
  }
  let at = -1;
  for (const d of dispatches) {
    const i = tl.indexOf(`id="${postAnchor(d)}"`);
    if (i < 0) { problems.push(`timeline: ${d.id} is not shown`); continue; }
    if (i < at) problems.push(`timeline: ${d.id} is shown out of order`);
    at = i;
    if (d.text && !tl.includes(dispatchTextHtml(d.text))) problems.push(`timeline: the words of ${d.id} are not all there`);
    for (const p of d.images || []) { const s = smallSize(p); if (!tl.slice(i).includes(`width="${s.w}" height="${s.h}"`)) problems.push(`timeline: a photograph of ${d.id} has no reserved size`); }
  }
  console.log(`dispatches: ${dispatches.length} on /timeline/ in order, the newest on the threshold above What’s new; nothing private in the public manifest`);
}

// ── The Field Guide: synced files untouched, the page's words exactly the manuscript, cross-links land ──
{
  const { createHash } = await import('node:crypto');
  const src = JSON.parse(readFileSync(new URL('../src/content/field-guide/SOURCE.json', import.meta.url), 'utf8'));
  for (const [f, h] of Object.entries(src.files)) {
    const p = new URL('../' + f, import.meta.url);
    if (!existsSync(p)) problems.push(`field guide: synced file ${f} is missing`);
    else if (createHash('sha256').update(readFileSync(p)).digest('hex') !== h) problems.push(`field guide: ${f} was edited here; change it in the master repository and run npm run sync-field-guide`);
  }
  const { parseManuscript, bookText, words, compareWords } = await import('../src/field-guide/manuscript.mjs');
  const book = parseManuscript(readFileSync(new URL('../src/content/field-guide/MASTER-MANUSCRIPT.md', import.meta.url), 'utf8'));
  const html = readFileSync(join(dist, 'field-guide/index.html'), 'utf8');
  const art = html.slice(html.indexOf('<article class="fg-text"'), html.indexOf('</article>') + 10);
  // The page's own text, leaving out everything marked data-web (contents, pictures, notes, links lists).
  const VOID = /^(img|source|br|hr|meta|link|input|wbr)$/i;
  const stack = []; let skip = -1; let out = ''; let last = 0;
  for (const m of art.matchAll(/<(\/?)([a-zA-Z0-9]+)((?:[^>"]|"[^"]*")*)>/g)) {
    if (skip < 0) out += art.slice(last, m.index);
    last = m.index + m[0].length;
    const [, close, tag, attrs] = m;
    if (close) { const t = stack.pop(); if (stack.length === skip) skip = -1; if (t !== tag.toLowerCase()) { problems.push(`field guide: unbalanced <${tag}>`); break; } }
    else if (!VOID.test(tag) && !attrs.endsWith('/')) { stack.push(tag.toLowerCase()); if (skip < 0 && /\sdata-web\b/.test(attrs)) skip = stack.length - 1; }
    if (skip < 0) out += /^(p|li|h\d|dt|dd|div|section|header|ul|dl|aside|figure)$/i.test(tag) ? '\n' : '';
  }
  const text = out.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const diff = compareWords(words(bookText(book)), words(text));
  if (diff.length) problems.push(...diff.slice(0, 15).map((d) => `field guide page: ${d}`));
  // Every chapter is in the contents, and every cross-link's #anchor exists on its page.
  for (const c of book.chapters) if (!html.includes(`href="#${c.id}"`) || !html.includes(`id="${c.id}"`)) problems.push(`field guide: chapter ${c.id} missing from the page or its contents`);
  const reg = JSON.parse(readFileSync(new URL('../src/content/field-guide/cross-links.json', import.meta.url), 'utf8'));
  for (const l of reg.links) {
    if (/^https?:/.test(l.href)) continue;
    const [path, hash] = l.href.split('#');
    const full = base + path.replace(/^\//, '');
    if (!exists(full)) { problems.push(`field guide cross-link ${l.id}: ${l.href} leads nowhere`); continue; }
    // a piece of gear can be hidden at any time: its links then lead to the Altar itself (altarLinks)
    if (hash && path !== '/altar/' && !readFileSync(join(dist, full.slice(base.length), 'index.html'), 'utf8').includes(`id="${hash}"`)) problems.push(`field guide cross-link ${l.id}: ${path} has no #${hash}`);
    if (l.anchor && !html.includes(`id="${l.chapter}--${l.anchor}"`)) problems.push(`field guide cross-link ${l.id}: section ${l.anchor} isn't in ${l.chapter}`);
  }
  for (const f of ['Nola-Drift-Field-Guide.pdf', 'Nola-Drift-Field-Guide.epub']) if (!existsSync(join(dist, 'downloads', f))) problems.push(`field guide: downloads/${f} missing`);
  const epub = readFileSync(join(dist, 'downloads/Nola-Drift-Field-Guide.epub'));
  if (epub.toString('latin1', 30, 58) !== 'mimetypeapplication/epub+zip') problems.push('field guide: the EPUB does not start with an uncompressed mimetype');
  if (readFileSync(join(dist, 'downloads/Nola-Drift-Field-Guide.pdf')).toString('latin1', 0, 5) !== '%PDF-') problems.push('field guide: the PDF is not a PDF');
  if (!diff.length) console.log(`field guide: page text identical to the manuscript (${words(bookText(book)).length} words), edition ${src.edition}, ${reg.links.length} cross-links land`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${files.length} pages`);
  process.exit(1);
}
console.log(`ok: ${files.length} pages, all internal links and assets resolve, all counts agree (${hubStats ? `hub: ${hubStats.collections} collections, ${hubStats.packs} packs, ${hubStats.effects} effects, ${hubStats.samples} samples · ` : ''}music: ${musicStats.releases} releases, ${musicStats.tracks} tracks)`);
