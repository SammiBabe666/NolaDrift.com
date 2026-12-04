// Build the static site into dist/.
//
//   npm run build                  → for https://noladrift.com (base "/")
//   BASE_PATH=/NolaDrift.com/ SITE_URL=https://sammibabe666.github.io npm run build
//                                  → for a github.io preview
//
// No dependencies: Node 18+ only.

import { rmSync, mkdirSync, cpSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { env } from './src/lib.mjs';
import { site } from './src/data/site.mjs';

const norm = (b) => ('/' + (b || '').replace(/^\/+|\/+$/g, '') + '/').replace(/\/+/g, '/');
env.base = norm(process.env.BASE_PATH);
// Only the origin is used; the path part comes from BASE_PATH.
env.siteUrl = new URL(process.env.SITE_URL || site.domain).origin.replace('http://', 'https://');

const { allPages, legacyStubs } = await import('./src/pages.mjs');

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
const today = new Date().toISOString().slice(0, 10);
const abs = (p) => env.siteUrl + env.base + p.replace(/^\//, '');
const urls = pages.filter((p) => !p.noSitemap).map((p) => `  <url><loc>${abs(p.path)}</loc><lastmod>${today}</lastmod></url>`);
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
const preview = env.siteUrl !== site.domain;
writeFileSync(join(out, 'robots.txt'), preview ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
writeFileSync(join(out, '.nojekyll'), '');

console.log(`built ${pages.length} pages → dist/  (base ${env.base}, site ${env.siteUrl}${preview ? ', preview: noindex' : ''})`);
