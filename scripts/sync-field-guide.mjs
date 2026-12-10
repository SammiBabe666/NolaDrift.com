// Bring a released edition of The Nola Drift Field Guide into this site.
//
//   git clone --branch v1.0.0 https://github.com/SammiBabe666/Nola-Drift-field-guide-repo-master-manuscript ../field-guide
//   npm run sync-field-guide -- ../field-guide
//
// The master repository is the only place the Field Guide is written. This copies,
// unchanged, what the site needs from a checkout of a tagged release:
//   manuscript, reader + renderer   → src/content/field-guide/, src/field-guide/
//   cross-links, picture list       → src/content/field-guide/
//   web pictures, sharing image     → public/images/field-guide/
//   PDF + EPUB                      → public/downloads/
// and records the edition, the commit and every file's checksum in
// src/content/field-guide/SOURCE.json. `npm test` refuses to deploy if any synced
// file has been edited here since, or if the page's words differ from the manuscript.

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const from = resolve(process.argv[2] || '');
if (!process.argv[2] || !existsSync(join(from, 'manuscript/MASTER-MANUSCRIPT.md'))) {
  console.error('usage: npm run sync-field-guide -- /path/to/Nola-Drift-field-guide-repo-master-manuscript');
  process.exit(1);
}
const root = new URL('..', import.meta.url).pathname;
const edition = JSON.parse(readFileSync(join(from, 'publications/publication-metadata/edition.json'), 'utf8'));
const masterSums = JSON.parse(readFileSync(join(from, 'publications/publication-metadata/checksums.json'), 'utf8'));
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');

// The master's own checksums must match its files: the editions were built from this manuscript.
for (const [f, h] of Object.entries(masterSums)) if (f !== 'edition' && sha(join(from, f)) !== h) {
  console.error(`${f} in the master checkout doesn't match its checksums.json. Rebuild the publications there first (npm run build).`);
  process.exit(1);
}

const copies = [
  ['manuscript/MASTER-MANUSCRIPT.md', 'src/content/field-guide/MASTER-MANUSCRIPT.md'],
  ['scripts/lib/manuscript.mjs', 'src/field-guide/manuscript.mjs'],
  ['scripts/lib/render.mjs', 'src/field-guide/render.mjs'],
  ['website/content/cross-links.json', 'src/content/field-guide/cross-links.json'],
  ['assets/chapter-art/art.json', 'src/content/field-guide/art.json'],
  ['website/content/images/sizes.json', 'src/content/field-guide/image-sizes.json'],
  ['publications/publication-metadata/edition.json', 'src/content/field-guide/edition.json'],
  ['website/content/share.jpg', 'public/images/field-guide/share.jpg'],
  ['publications/pdf/Nola-Drift-Field-Guide.pdf', 'public/downloads/Nola-Drift-Field-Guide.pdf'],
  ['publications/epub/Nola-Drift-Field-Guide.epub', 'public/downloads/Nola-Drift-Field-Guide.epub'],
];
rmSync(join(root, 'public/images/field-guide'), { recursive: true, force: true });
for (const f of readdirSync(join(from, 'website/content/images'))) if (/\.(jpg|webp)$/.test(f)) copies.push([`website/content/images/${f}`, `public/images/field-guide/${f}`]);

const files = {};
for (const [a, b] of copies) {
  mkdirSync(dirname(join(root, b)), { recursive: true });
  copyFileSync(join(from, a), join(root, b));
  files[b] = sha(join(root, b));
}
let commit = null;
try { commit = execFileSync('git', ['-C', from, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch {}
let tag = null;
try { tag = execFileSync('git', ['-C', from, 'describe', '--tags', '--exact-match'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch {}
writeFileSync(join(root, 'src/content/field-guide/SOURCE.json'), JSON.stringify({
  about: 'Copied by scripts/sync-field-guide.mjs from the master repository. Do not edit these files here: change the master and sync again. npm test checks every checksum.',
  repository: 'https://github.com/SammiBabe666/Nola-Drift-field-guide-repo-master-manuscript',
  edition: edition.version,
  tag,
  commit,
  files,
}, null, 2) + '\n');
console.log(`synced edition ${edition.version}${tag ? ` (${tag})` : ''}${commit ? ` @ ${commit.slice(0, 7)}` : ''}: ${copies.length} files`);
if (!tag) console.warn('note: the checkout is not on a release tag. Fine for a preview; tag a release in the master before publishing.');
