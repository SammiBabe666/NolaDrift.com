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
  else { const h = readFileSync(join(dist, path.slice(base.length), path.endsWith('/') ? 'index.html' : ''), 'utf8'); if (/noindex/.test(h) && !previewBuild) problems.push(`sitemap: ${l} is marked noindex`); }
}
for (const m of sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) if (!/^\d{4}-\d{2}-\d{2}$/.test(m[1])) problems.push(`sitemap: bad lastmod ${m[1]}`);
const robots = existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : '';
if (!/User-agent: \*/.test(robots)) problems.push('robots.txt is missing');
if (/Disallow: \/(css|js|images|fonts|audio)/.test(robots)) problems.push('robots.txt blocks site assets');

// ── Counts: no page may state a number that disagrees with the shared statistics ──
const { hubStats, musicStats, tarotStats } = await import('../src/data/stats.mjs');
const { releases } = await import('../src/data/releases.mjs');
const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const num = (w) => (/^\d+$/.test(w) ? +w : W.indexOf(w.toLowerCase()));
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
const NUM = `(\\d+|${W.join('|')})`;
for (const f of files) {
  const rel = relative(dist, f), t = text(readFileSync(f, 'utf8'));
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
  if (u.image && !(existsSync(join(dist, u.image.replace(/^\//, '') + '.jpg')) && existsSync(join(dist, u.image.replace(/^\//, '') + '.webp')))) problems.push(`${where}: image ${u.image} needs .jpg and .webp`);
  if (u.image && !u.alt) problems.push(`${where}: image needs alt text`);
  if (u.url && !/^https:\/\//.test(u.url)) {
    const [path, hash] = u.url.split('#');
    const full = base + path.replace(/^\//, '');
    if (!exists(full)) problems.push(`${where}: link ${u.url} leads nowhere`);
    else if (hash) { const h = readFileSync(join(dist, full.slice(base.length), 'index.html'), 'utf8'); if (!h.includes(`id="${hash}"`)) problems.push(`${where}: ${path} has no #${hash}`); }
  }
}
{
  const home = readFileSync(join(dist, 'index.html'), 'utf8');
  const shown = [...home.matchAll(/<h3 class="wn-title">([^<]+)<\/h3>/g)].map((m) => m[1]);
  const want = sortedUpdates().slice(0, 3).map((u) => u.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  if (JSON.stringify(shown) !== JSON.stringify(want)) problems.push(`index.html: What's new shows ${JSON.stringify(shown)}, expected the three newest ${JSON.stringify(want)}`);
  if (updates.length > 3 && !exists(base + 'updates/')) problems.push('updates/: missing, but the threshold links to it');
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${files.length} pages`);
  process.exit(1);
}
console.log(`ok: ${files.length} pages, all internal links and assets resolve, all counts agree (${hubStats ? `hub: ${hubStats.collections} collections, ${hubStats.packs} packs, ${hubStats.effects} effects, ${hubStats.samples} samples · ` : ''}music: ${musicStats.releases} releases, ${musicStats.tracks} tracks)`);
