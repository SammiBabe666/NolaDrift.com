// Build the static site into dist/.
//
//   npm run build                  → for https://noladrift.com (base "/")
//   BASE_PATH=/NolaDrift.com/ SITE_URL=https://sammibabe666.github.io npm run build
//                                  → for a github.io preview
//
// No dependencies: Node 18+ only.

import { rmSync, mkdirSync, cpSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { env } from './src/lib.mjs';
import { site } from './src/data/site.mjs';

const norm = (b) => ('/' + (b || '').replace(/^\/+|\/+$/g, '') + '/').replace(/\/+/g, '/');
env.base = norm(process.env.BASE_PATH);
// Only the origin is used; the path part comes from BASE_PATH.
env.siteUrl = new URL(process.env.SITE_URL || site.domain).origin.replace('http://', 'https://');
// NO_GTM=1 leaves Google Tag Manager out (private admin previews must not count as visits).
if (process.env.NO_GTM === '1') env.gtm = null;

const { allPages, legacyStubs } = await import('./src/pages.mjs');

const out = new URL('./dist/', import.meta.url).pathname;
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(new URL('./public/', import.meta.url).pathname, out, { recursive: true });

const { checkConflicts, linkFixer, dressObservatory, menuObservatory, supportObservatory } = await import('./src/house.mjs');
const { altarLinks } = await import('./src/data/altar.mjs');
const pages = [...allPages(), ...legacyStubs()];
checkConflicts(pages, out); // a House Builder room can never replace something that exists
const fixLinks = linkFixer(pages, out);
for (const p of pages) {
  const file = p.file || join(p.path.replace(/^\//, ''), 'index.html');
  const dest = join(out, file);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, altarLinks(fixLinks(p.wrap(p), p), env.base));
}
menuObservatory(out);
dressObservatory(out);
supportObservatory(out);

// The Drift Glyph Alphabet for the browser, from the one mapping (alphabet/mapping.json),
// and the hidden inscriptions without their English (src/data/inscriptions.mjs).
{
  const { browserData, NORTHERN } = await import('./src/drift.mjs');
  const { publicRegistry } = await import('./src/inscriptions.mjs');
  mkdirSync(join(out, 'data'), { recursive: true });
  writeFileSync(join(out, 'data', 'drift-alphabet.json'), JSON.stringify(browserData()));
  writeFileSync(join(out, 'data', 'northern-alphabet.json'), JSON.stringify(NORTHERN.browserData())); // the Northern dialect
  writeFileSync(join(out, 'data', 'drift-inscriptions.json'), JSON.stringify(publicRegistry()));
}

// The OP-1 Archive's ZIP bundles, made here from the original files so they can never fall behind.
{
  const { op1Bundles, op1Manifest } = await import('./src/data/op1.mjs');
  const { zip } = await import('./src/zip.mjs');
  const catName = new Map(op1Manifest.categories.map((c) => [c.id, c.name.replace(/[\\/:*?"<>|]/g, '-')]));
  for (const b of op1Bundles) {
    const used = new Set(), list = [];
    for (const r of b.resources) for (const f of r.files) {
      const dir = b.one ? '' : `${catName.get(r.category) || 'Other'}/`;
      let name = dir + f.name;
      if (used.has(name)) name = `${dir}${r.slug}/${f.name}`;
      used.add(name);
      list.push({ name, data: readFileSync(new URL('./public' + f.path, import.meta.url)) });
    }
    const readme = ['The OP-1 Archive - SAMMIBABE Collection', 'by Nola Drift - https://noladrift.com/workshop/', '', ...b.resources.map((r) => `${r.files.map((f) => f.name).join(', ')}\n  ${r.title} by ${r.creator}${r.sourceUrl ? `\n  ${r.sourceUrl}` : ''}`), ''].join('\n');
    writeFileSync(join(out, b.path), zip([...list, { name: 'READ ME.txt', data: Buffer.from(readme) }]));
  }
}

// The music admin's preview: the site's own music templates, published as plain browser
// modules so the private admin can render a release exactly as the site will before it is
// published. Only data-free template code goes here (no manifests, nothing private).
{
  const files = ['render-core.mjs', 'music-pages.mjs', 'updates-render.mjs', 'journal-render.mjs', 'journal-html.mjs', 'gallery-render.mjs', 'shrine-render.mjs', 'altar-render.mjs', 'dispatches-render.mjs', 'house-render.mjs', 'house-schema.mjs', 'sigils.mjs', 'glyphs.mjs', 'data/site.mjs', 'data/link-labels.mjs', 'data/update-categories.mjs'];
  for (const f of files) {
    const dest = join(out, '_admin', f);
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(new URL('./src/' + f, import.meta.url).pathname, dest);
  }
  const { ver } = await import('./src/lib.mjs');
  const { demosIntro } = await import('./src/data/drift.mjs');
  const sprites = ['/images/sigils/sigils.svg', '/images/glyphs/glyphs.svg'];
  writeFileSync(join(out, '_admin', 'render-env.json'), JSON.stringify({
    schema: 1,
    built: new Date().toISOString(),
    ver: Object.fromEntries(sprites.map((p) => [p, ver(p)])),
    demosIntro,
    // Pages the admin preview swaps its rendering into (their header, footer and styles are kept).
    shells: { home: '/drift/', discography: '/discography/', release: '/discography/two-mirrors-facing/', demos: '/demos/', threshold: '/', updates: '/updates/', journal: '/journal/', shrine: '/shrine/', altar: '/altar/', timeline: '/timeline/', house: '/updates/' },
  }));
  // What the House Builder needs to know about the rest of the site: the rooms that can hold
  // pages, the order of all the rooms, and every address already in use.
  const h = await import('./src/data/house.mjs');
  const { rooms, roomOrder } = await import('./src/data/rooms.mjs');
  const top = readdirSync(new URL('./public/', import.meta.url).pathname).map((f) => `/${f.replace(/\.[a-z0-9]+$/i, '')}/`);
  writeFileSync(join(out, '_admin', 'house-env.json'), JSON.stringify({
    schema: 1,
    css: `/css/house.css?v=${ver('/css/house.css')}`,
    hosts: h.hostRooms,
    rooms: roomOrder.map((k) => ({ key: k, name: rooms[k].name, path: rooms[k].href || rooms[k].path, note: rooms[k].note })),
    taken: [...new Set([...pages.filter((p) => !p.house && p.path && !p.file).map((p) => p.path), ...top, '/_admin/'])].filter((p) => p !== '/'),
  }));
}

// The Viewing Room: the public list of the website's videos (the counter only counts these).
{
  const { videoList } = await import('./src/viewing.mjs');
  videoList(out, { base: env.base, siteUrl: env.siteUrl });
}

// sitemap.xml + robots.txt
// <lastmod> is the date of the last commit that touched the files a page is made from
// (page.sources, else the page templates), so it only moves when the page really changes.
// If git history isn't available the date is left out rather than guessed.
const gitDates = {};
const gitDate = (paths) => {
  const k = paths.join('|');
  if (!(k in gitDates)) {
    try { gitDates[k] = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null; }
    catch { gitDates[k] = null; }
  }
  return gitDates[k];
};
const TEMPLATE = ['src/pages.mjs', 'src/lib.mjs', 'src/data/site.mjs'];
const lastmod = (p) => p.lastmod || gitDate([...TEMPLATE, ...(p.sources || [])]);
const abs = (p) => env.siteUrl + env.base + p.replace(/^\//, '');
const urls = pages.filter((p) => !p.noSitemap && !p.noindex).map((p) => { const d = lastmod(p); return `  <url><loc>${abs(p.path)}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`; });
// The Observatory is built in its own repository and copied into public/observatory/
// (npm run sync-observatory); its routes are listed in its data/routes.json.
try {
  const obsRoutes = JSON.parse(readFileSync(join(out, 'observatory', 'data', 'routes.json'), 'utf8'));
  const d = gitDate(['public/observatory']);
  for (const r of obsRoutes) urls.push(`  <url><loc>${abs(r)}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`);
} catch { /* no Observatory in this build */ }
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
const preview = env.siteUrl !== site.domain;
// /_admin/ holds only template code for the private admin's previews (no pages): kept out of search.
writeFileSync(join(out, 'robots.txt'), preview ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /_admin/\n\nSitemap: ${abs('/sitemap.xml')}\n`);
writeFileSync(join(out, '.nojekyll'), '');

console.log(`built ${pages.length} pages → dist/  (base ${env.base}, site ${env.siteUrl}${preview ? ', preview: noindex' : ''})`);
