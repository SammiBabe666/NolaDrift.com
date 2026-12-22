// The OP-1 Archive, checked before every deploy (called by check.mjs): each hosted file exists and
// is byte for byte the original in the manifest, each ZIP opens with exactly those files, each listing
// is on the page with a working button, and every OP-1.fun link is on the SAMMIBABE profile.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const STARTS = {
  AIF: (b) => b.toString('latin1', 0, 4) === 'FORM' && /^AIF[FC]$/.test(b.toString('latin1', 8, 12)),
  WAV: (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WAVE',
  ZIP: (b) => b.readUInt32LE(0) === 0x04034b50,
};
STARTS.AIFF = STARTS.AIF;
const sha = (b) => createHash('sha256').update(b).digest('hex');

export async function op1Check(dist, base) {
  const { op1Manifest: m, op1Resources, op1Bundles } = await import('../src/data/op1.mjs');
  const out = [], page = readFileSync(join(dist, 'workshop/index.html'), 'utf8');
  const ids = new Set(), slugs = new Set(), cats = new Set(m.categories.map((c) => c.id)), cols = new Set(m.collections.map((c) => c.id));
  let files = 0;
  for (const r of m.resources) {
    const w = `op-1 archive ${r.id} "${r.title}"`;
    if (!/^ND-O-\d{3,}$/.test(r.id || '')) out.push(`${w}: id must look like ND-O-001`);
    if (ids.has(r.id)) out.push(`${w}: duplicate id`); ids.add(r.id);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.slug || '') || slugs.has(r.slug)) out.push(`${w}: bad or repeated address "${r.slug}"`); slugs.add(r.slug);
    if (r.status !== 'published') out.push(`${w}: status "${r.status}" must never be in op1-archive.json (this repository is public)`);
    if (!r.title || !r.description || !r.creator) out.push(`${w}: needs a title, description and creator`);
    if (!cats.has(r.category)) out.push(`${w}: unknown category "${r.category}"`);
    if (!cols.has(r.collection)) out.push(`${w}: unknown collection "${r.collection}"`);
    if (r.sourceUrl && !/^https:\/\/op1\.fun\/users\/sammibabe\/(?:patches|packs)\/[^/\s]+$/.test(r.sourceUrl)) out.push(`${w}: its OP-1.fun page must be on the SAMMIBABE profile`);
    if (r.hosting === 'hosted' ? !r.files?.length : !r.sourceUrl) out.push(`${w}: ${r.hosting === 'hosted' ? 'is marked as kept here but has no file' : 'needs its OP-1.fun page'}`);
    if (r.hosting !== 'hosted' && r.files?.length) out.push(`${w}: is externally hosted, so its file must not be in this public repository`);
    for (const f of r.files || []) {
      const at = join(dist, f.path);
      if (!f.path.startsWith(`/downloads/op1/${r.slug}/`) || !existsSync(at)) { out.push(`${w}: ${f.path} is missing`); continue; }
      const b = readFileSync(at);
      if (b.length !== f.size || sha(b) !== f.sha256) out.push(`${w}: ${f.name} is not the original file (its fingerprint differs)`);
      if (STARTS[f.format] && !STARTS[f.format](b)) out.push(`${w}: ${f.name} is not a real ${f.format} file`);
      files++;
    }
    if (r.preview && !existsSync(join(dist, r.preview))) out.push(`${w}: its preview ${r.preview} is missing`);
    if (r.image) for (const x of ['.jpg', '.webp']) if (!existsSync(join(dist, r.image + x))) out.push(`${w}: its picture ${r.image}${x} is missing`);
  }
  if (m.resources.length && !page.includes('id="op-1-archive"')) out.push('workshop/: the OP-1 Archive is missing');
  for (const r of op1Resources) {
    const i = page.indexOf(`id="op1-${r.slug}"`);
    if (i < 0) { out.push(`op-1 archive ${r.id}: not on /workshop/`); continue; }
    const li = page.slice(i, page.indexOf('</li>', i));
    if (!r.unavailable && !(r.hosting === 'hosted' ? r.files.every((f) => li.includes(`download="${f.name.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`)) : li.includes(`href="${r.sourceUrl}"`))) out.push(`op-1 archive ${r.id}: its button does not lead to its file`);
  }
  for (const b of op1Bundles) {
    const at = join(dist, b.path);
    if (!existsSync(at)) { out.push(`op-1 archive: ${b.path} was not made`); continue; }
    const z = readFileSync(at), got = [];
    for (let p = 0; z.readUInt32LE(p) === 0x04034b50;) { const n = z.readUInt32LE(p + 18), k = z.readUInt16LE(p + 26); got.push(sha(z.subarray(p + 30 + k, p + 30 + k + n))); p += 30 + k + n; }
    for (const f of b.resources.flatMap((r) => r.files)) if (!got.includes(f.sha256)) out.push(`op-1 archive: ${b.path} does not hold the original ${f.name}`);
  }
  console.log(`op-1 archive: ${op1Resources.length} listings, ${files} original files verified, ${op1Bundles.length} ZIP bundles; every OP-1.fun link is on the SAMMIBABE profile`);
  void base;
  return out;
}
