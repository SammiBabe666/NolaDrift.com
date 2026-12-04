// Validate the built site: every internal link, image, script and stylesheet must exist,
// every page needs a title, description and canonical, and no page may use an id twice.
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

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${files.length} pages`);
  process.exit(1);
}
console.log(`ok: ${files.length} pages, all internal links and assets resolve`);
