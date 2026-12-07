// Build the static site into dist/.
//
//   npm run build                  → for https://noladrift.com (base "/")
//   BASE_PATH=/NolaDrift.com/ SITE_URL=https://sammibabe666.github.io npm run build
//                                  → for a github.io preview
//
// No dependencies: Node 18+ only.

import { rmSync, mkdirSync, cpSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { env } from './src/lib.mjs';
import { site } from './src/data/site.mjs';

const norm = (b) => ('/' + (b || '').replace(/^\/+|\/+$/g, '') + '/').replace(/\/+/g, '/');
env.base = norm(process.env.BASE_PATH);
// Only the origin is used; the path part comes from BASE_PATH.
env.siteUrl = new URL(process.env.SITE_URL || site.domain).origin.replace('http://', 'https://');

const { allPages, legacyStubs } = await import('./src/pages.mjs');
const { buildDay } = await import('./src/daily.mjs');
const { toISO } = await import('./public/js/daily-core.mjs');

const out = new URL('./dist/', import.meta.url).pathname;
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(new URL('./public/', import.meta.url).pathname, out, { recursive: true });

const pages = [...allPages(), ...legacyStubs()];
for (const p of pages) {
  const file = p.file || join(p.path.replace(/^\//, ''), 'index.html');
  const dest = join(out, file);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, p.wrap(p));
}

// sitemap.xml + robots.txt
// <lastmod> is the date of the last commit that touched the files a page is made from
// (page.sources, else the page templates), so it only moves when the page really changes.
// The Daily Drift pages change every day, so theirs is the day they were built for.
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
const lastmod = (p) => (p.daily ? toISO(buildDay()) : gitDate([...TEMPLATE, ...(p.sources || [])]));
const abs = (p) => env.siteUrl + env.base + p.replace(/^\//, '');
const urls = pages.filter((p) => !p.noSitemap && !p.noindex).map((p) => { const d = lastmod(p); return `  <url><loc>${abs(p.path)}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`; });
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
const preview = env.siteUrl !== site.domain;
writeFileSync(join(out, 'robots.txt'), preview ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
writeFileSync(join(out, '.nojekyll'), '');

console.log(`built ${pages.length} pages → dist/  (base ${env.base}, site ${env.siteUrl}${preview ? ', preview: noindex' : ''})`);
