// ─────────────────────────────────────────────────────────────
// MUSIC CHECK — run before every deploy and every admin preview.
//
//   node scripts/music-check.mjs
//
// Checks src/data/music/releases.json, demos.json and src/data/updates.json, and every file they point at:
//   · the manifests are well-formed (ids, slugs, statuses, dates, track numbers, links)
//   · every MP3 exists where it should (public/ for entries on the site,
//     private-media/ for drafts and trashed entries) and really is an MP3
//   · every cover / photo exists as both .jpg and .webp and really is that kind of image
//   · nothing is larger than GitHub accepts
// Exits with an error (so the site is NOT deployed) if anything is wrong.
// No dependencies: Node 18+ only.
// ─────────────────────────────────────────────────────────────

import { existsSync, readFileSync, statSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const problems = [];
const warnings = [];
const MB = 1024 * 1024;
const HARD_LIMIT = 100 * MB; // GitHub refuses files over 100 MB
const SOFT_LIMIT = 50 * MB; // GitHub warns over 50 MB

const read = (f) => {
  try { return JSON.parse(readFileSync(join(root, 'src/data/music', f), 'utf8')); }
  catch (e) { problems.push(`src/data/music/${f}: cannot be read as JSON (${e.message})`); return null; }
};

const STATUSES = ['published', 'scheduled', 'draft', 'trashed'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{1,3}:[0-5]\d$/;
const onSite = (x) => x.status === 'published' || x.status === 'scheduled';
const where = (x) => (onSite(x) ? 'public' : 'private-media');
const realDate = (d) => DATE.test(d) && !Number.isNaN(Date.parse(d + 'T12:00:00Z')) && new Date(d + 'T12:00:00Z').toISOString().slice(0, 10) === d;

function head(file, n = 16) {
  const fd = openSync(file, 'r');
  const b = Buffer.alloc(n);
  readSync(fd, b, 0, n, 0);
  closeSync(fd);
  return b;
}

// An MP3 starts with an ID3v2 tag ("ID3") or straight away with an MPEG audio frame (11 sync bits).
// After an ID3 tag, the first frame must follow it.
function isMp3(file) {
  const b = head(file, 10);
  if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) {
    const size = ((b[6] & 0x7f) << 21) | ((b[7] & 0x7f) << 14) | ((b[8] & 0x7f) << 7) | (b[9] & 0x7f);
    const footer = b[5] & 0x10 ? 10 : 0;
    const fd = openSync(file, 'r');
    const f = Buffer.alloc(4096);
    const got = readSync(fd, f, 0, 4096, 10 + size + footer);
    closeSync(fd);
    // allow a little padding before the first frame
    for (let i = 0; i < got - 1; i++) if (f[i] === 0xff && (f[i + 1] & 0xe0) === 0xe0) return true;
    return false;
  }
  return b[0] === 0xff && (b[1] & 0xe0) === 0xe0;
}
const isJpeg = (file) => { const b = head(file, 3); return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff; };
const isWebp = (file) => { const b = head(file, 12); return b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP'; };

function checkFile(label, base, path, kind) {
  if (!path || typeof path !== 'string' || !path.startsWith('/')) { problems.push(`${label}: ${kind} path "${path}" must start with /`); return; }
  if (/\.\.|\/\/|[^A-Za-z0-9/._-]/.test(path)) { problems.push(`${label}: ${kind} path "${path}" has characters that are not allowed`); return; }
  // Shared site art (e.g. /images/nola-crown) always lives in public/.
  const candidates = [join(root, base, path)];
  if (base !== 'public') candidates.push(join(root, 'public', path));
  const file = candidates.find(existsSync);
  if (!file) { problems.push(`${label}: missing ${kind} ${base}${path}`); return; }
  const size = statSync(file).size;
  if (size === 0) problems.push(`${label}: ${kind} ${path} is empty`);
  if (size > HARD_LIMIT) problems.push(`${label}: ${kind} ${path} is ${(size / MB).toFixed(1)} MB; GitHub refuses files over 100 MB`);
  else if (size > SOFT_LIMIT) warnings.push(`${label}: ${kind} ${path} is ${(size / MB).toFixed(1)} MB (over GitHub's 50 MB recommendation)`);
  if (kind === 'audio' && !isMp3(file)) problems.push(`${label}: ${path} is not an MP3 file`);
  if (/\.jpe?g$/.test(path) && !isJpeg(file)) problems.push(`${label}: ${path} is not a JPEG image`);
  if (/\.webp$/.test(path) && !isWebp(file)) problems.push(`${label}: ${path} is not a WebP image`);
}

const checkImage = (label, base, src, variants) => {
  if (/\.(png|jpe?g|webp|gif|svg)$/.test(src)) { checkFile(label, base, src, 'image'); return; }
  for (const v of variants) checkFile(label, base, src + v, 'image');
};

function checkLinks(label, links) {
  if (links == null) return;
  if (typeof links !== 'object' || Array.isArray(links)) { problems.push(`${label}: links must be an object`); return; }
  for (const [k, v] of Object.entries(links)) if (typeof v !== 'string' || !/^https:\/\/[^\s"<>]+$/.test(v)) problems.push(`${label}: ${k} link "${v}" is not an https:// address`);
}

function common(label, x, ids, slugs) {
  if (!x.id || typeof x.id !== 'string') problems.push(`${label}: has no id`);
  else if (ids.has(x.id)) problems.push(`${label}: id ${x.id} is used twice`);
  else ids.add(x.id);
  if (!SLUG.test(x.slug || '')) problems.push(`${label}: slug "${x.slug}" must be lowercase letters, numbers and dashes`);
  else if (slugs.has(x.slug)) problems.push(`${label}: slug ${x.slug} is used twice`);
  else slugs.add(x.slug);
  if (!STATUSES.includes(x.status)) problems.push(`${label}: status "${x.status}" must be one of ${STATUSES.join(', ')}`);
  if (!x.title || typeof x.title !== 'string') problems.push(`${label}: needs a title`);
  if (!realDate(x.date)) problems.push(`${label}: date "${x.date}" must be a real date, YYYY-MM-DD`);
}

const rel = read('releases.json');
const dem = read('demos.json');
let counts = { releases: 0, onSite: 0, tracks: 0, demos: 0, demosOnSite: 0 };

if (rel) {
  if (rel.schema !== 1 || !Array.isArray(rel.releases)) problems.push('releases.json: expected { "schema": 1, "releases": [...] }');
  const ids = new Set(), slugs = new Set();
  let featured = 0;
  for (const [i, r] of (rel.releases || []).entries()) {
    const label = `release ${r.slug || '#' + (i + 1)}`;
    common(label, r, ids, slugs);
    const base = where(r);
    counts.releases++;
    if (onSite(r)) counts.onSite++;
    if (r.featured && onSite(r)) featured++;
    if (!r.type || typeof r.type !== 'string') problems.push(`${label}: needs a type (Album, EP, Single…)`);
    if (typeof r.summary !== 'string' || !r.summary.trim()) problems.push(`${label}: needs a summary (the short description)`);
    if (!r.cover) problems.push(`${label}: needs a cover`);
    else checkImage(label, base, r.cover, ['.jpg', '.webp']);
    if (onSite(r) && !r.coverAlt) problems.push(`${label}: needs a description of the cover (coverAlt) for screen readers`);
    if (!Array.isArray(r.tags)) problems.push(`${label}: tags must be a list`);
    if (!r.links || typeof r.links !== 'object') problems.push(`${label}: needs a links object (it may be empty)`);
    checkLinks(label, r.links);
    if (r.bandcampId != null && !/^\d+$/.test(String(r.bandcampId))) problems.push(`${label}: bandcampId must be a number or null`);
    if (!Array.isArray(r.related)) problems.push(`${label}: related must be a list (it may be empty)`);
    if (!Array.isArray(r.tracks) || !r.tracks.length) problems.push(`${label}: needs at least one track`);
    else r.tracks.forEach((t, j) => {
      const tl = `${label} track ${j + 1}`;
      counts.tracks++;
      if (t.n !== j + 1) problems.push(`${tl}: is numbered ${t.n}, expected ${j + 1}`);
      if (!t.title) problems.push(`${tl}: needs a title`);
      if (t.time != null && t.time !== '' && !TIME.test(t.time)) problems.push(`${tl}: time "${t.time}" must look like 3:45`);
      if (t.audio) {
        if (!/\.mp3$/i.test(t.audio)) problems.push(`${tl}: ${t.audio} must be an .mp3`);
        else checkFile(tl, base, t.audio, 'audio');
      }
    });
  }
  // related releases must exist
  for (const r of rel.releases || []) for (const s of r.related || []) if (!slugs.has(s)) problems.push(`release ${r.slug}: related release "${s}" does not exist`);
  if (featured > 1) problems.push(`releases.json: ${featured} releases are featured; only one can be`);
}

if (dem) {
  if (dem.schema !== 1 || !Array.isArray(dem.demos)) problems.push('demos.json: expected { "schema": 1, "demos": [...] }');
  const ids = new Set(), slugs = new Set();
  for (const [i, d] of (dem.demos || []).entries()) {
    const label = `demo ${d.slug || '#' + (i + 1)}`;
    common(label, d, ids, slugs);
    const base = where(d);
    counts.demos++;
    if (onSite(d)) counts.demosOnSite++;
    if (!d.audio) problems.push(`${label}: needs an MP3`);
    else if (!/\.mp3$/i.test(d.audio)) problems.push(`${label}: ${d.audio} must be an .mp3`);
    else checkFile(label, base, d.audio, 'audio');
    if (d.time != null && d.time !== '' && !TIME.test(d.time)) problems.push(`${label}: time "${d.time}" must look like 1:45`);
    if (!d.cover) problems.push(`${label}: needs a cover (use /images/nola-crown when there is no photo)`);
    else checkImage(label, base, d.cover, d.photoAlt ? ['.jpg', '.webp', '-wide.jpg', '-wide.webp'] : ['.jpg', '.webp']);
    if (d.tags != null && (!Array.isArray(d.tags) || d.tags.some((t) => typeof t !== 'string'))) problems.push(`${label}: tags must be a list of words`);
  }
}

// What's new (src/data/updates.json): written by the admin too.
let upd = null;
try { upd = JSON.parse(readFileSync(join(root, 'src/data/updates.json'), 'utf8')); }
catch (e) { problems.push(`src/data/updates.json: cannot be read as JSON (${e.message})`); }
if (upd) {
  const { categories } = await import('../src/data/update-categories.mjs');
  if (upd.schema !== 1 || !Array.isArray(upd.updates)) problems.push('updates.json: expected { "schema": 1, "updates": [...] }');
  const ids = new Set();
  for (const [i, u] of (upd.updates || []).entries()) {
    const label = `update "${u.title || '#' + (i + 1)}"`;
    if (!u.id || ids.has(u.id)) problems.push(`${label}: needs a unique id`);
    ids.add(u.id);
    if (!realDate(u.date)) problems.push(`${label}: bad date ${u.date}`);
    if (!categories[u.category]) problems.push(`${label}: unknown category ${u.category}`);
    if (!u.title || !u.text || !u.url) problems.push(`${label}: needs a title, text and link`);
    if (u.url && !/^(https:\/\/[^\s"<>]+|\/[^\s"<>]*)$/.test(u.url)) problems.push(`${label}: link "${u.url}" must be a site path or an https:// address`);
    if (u.image) { checkImage(label, 'public', u.image, ['.jpg', '.webp']); if (!u.alt) problems.push(`${label}: the picture needs a description`); }
  }
  counts.updates = (upd.updates || []).length;
}

// "Now playing in the drift" (src/data/now-playing.json)
try {
  const np = JSON.parse(readFileSync(join(root, 'src/data/now-playing.json'), 'utf8'));
  if (!['featured', 'release', 'demo'].includes(np.source)) problems.push(`now-playing.json: source must be featured, release or demo`);
  if (np.source !== 'featured') {
    const list = np.source === 'release' ? rel?.releases : dem?.demos;
    const x = (list || []).find((e) => e.id === np.id);
    if (!x) problems.push(`now-playing.json: there is no ${np.source} with id ${np.id}`);
    else if (!onSite(x)) warnings.push(`now-playing.json: ${np.source} ${np.id} is not on the site, so the featured release is shown instead`);
  }
  if (np.line != null && typeof np.line !== 'string') problems.push('now-playing.json: line must be text');
} catch (e) { problems.push(`src/data/now-playing.json: cannot be read (${e.message})`); }

// The Gallery of the Drift (src/data/gallery.json): written by the admin too. Every size is a real image.
try {
  const gal = JSON.parse(readFileSync(join(root, 'src/data/gallery.json'), 'utf8'));
  if (gal.schema !== 1 || !Array.isArray(gal.photos)) problems.push('gallery.json: expected { "schema": 1, "photos": [...] }');
  for (const [i, ph] of (gal.photos || []).entries()) {
    const label = `gallery photo ${ph.id || '#' + (i + 1)}`;
    if (ph.status !== 'published') problems.push(`${label}: only published photographs belong in gallery.json (drafts stay in the private vault)`);
    if (!ph.image) problems.push(`${label}: needs an image`);
    else checkImage(label, 'public', ph.image, ['.jpg', '.webp', '-sm.jpg', '-sm.webp']);
    if (!String(ph.caption || '').trim()) problems.push(`${label}: needs a caption`);
  }
  counts.gallery = (gal.photos || []).length;
} catch (e) { if (existsSync(join(root, 'src/data/gallery.json'))) problems.push(`src/data/gallery.json: cannot be read (${e.message})`); }

// The Shrine of the Old Ones (src/data/shrine.json): written by the admin too. Every photograph and recording is real.
try {
  const sh = JSON.parse(readFileSync(join(root, 'src/data/shrine.json'), 'utf8'));
  if (sh.schema !== 1 || !Array.isArray(sh.prayers)) problems.push('shrine.json: expected { "schema": 1, "prayers": [...] }');
  checkImage('the Shrine’s altar', 'public', '/images/shrine/altar', ['.jpg', '.webp', '-sq.jpg', '-sq.webp']);
  for (const [i, p] of (sh.prayers || []).entries()) {
    const label = `prayer ${p.id || '#' + (i + 1)}`;
    if (!['published', 'scheduled'].includes(p.status)) problems.push(`${label}: only published prayers belong in shrine.json (drafts stay in the private vault)`);
    if (p.image) {
      if (!/^\/images\/prayers\/[a-z0-9-]+$/.test(p.image) || !(p.width > 0 && p.height > 0)) problems.push(`${label}: its photograph is not one added in the Prayer Manager`);
      else checkImage(label, 'public', p.image, ['.jpg', '.webp', '-sm.jpg', '-sm.webp']);
    }
    if (p.audio) {
      const f = join(root, 'public', p.audio);
      if (!/^\/audio\/prayers\/[a-z0-9-]+\.(?:mp3|m4a)$/.test(p.audio)) problems.push(`${label}: its recording is not one added in the Prayer Manager`);
      else if (!existsSync(f)) problems.push(`${label}: ${p.audio} is missing`);
      else {
        const b = readFileSync(f).subarray(0, 12);
        if (/m4a$/.test(p.audio) ? b.toString('latin1', 4, 8) !== 'ftyp' : !(b.toString('latin1', 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0))) problems.push(`${label}: ${p.audio} is not a real recording`);
      }
    }
  }
  counts.prayers = (sh.prayers || []).length;
} catch (e) { problems.push(`src/data/shrine.json: cannot be read (${e.message})`); }

// The Altar (src/data/altar.json): written by the admin too. Every photograph is real.
try {
  const al = JSON.parse(readFileSync(join(root, 'src/data/altar.json'), 'utf8'));
  if (al.schema !== 1 || !Array.isArray(al.gear)) problems.push('altar.json: expected { "schema": 1, "gear": [...] }');
  for (const [i, g] of (al.gear || []).entries()) {
    const label = `gear ${g.id || '#' + (i + 1)}`;
    if (g.status !== 'published') problems.push(`${label}: only published gear belongs in altar.json (drafts stay in the private vault)`);
    for (const p of g.images || []) {
      if (!/^\/images\/gear\/[a-z0-9-]+$/.test(p.image || '') || !(p.width > 0 && p.height > 0)) problems.push(`${label}: a photograph is not one added in the Gear & Altar Manager`);
      else checkImage(label, 'public', p.image, ['.jpg', '.webp', '-sm.jpg', '-sm.webp']);
    }
    for (const u of [g.website, g.makerUrl, g.docsUrl, ...(g.links || []).map((l) => l.url)]) if (u && !/^(?:https?:\/\/|\/)[^\s"<>]*$/.test(u)) problems.push(`${label}: the link "${u}" is not a web address`);
  }
  counts.gear = (al.gear || []).length;
} catch (e) { problems.push(`src/data/altar.json: cannot be read (${e.message})`); }

// Dispatches from the Drift (src/data/dispatches.json): written by the admin too. Every size is a real image.
try {
  const dsp = JSON.parse(readFileSync(join(root, 'src/data/dispatches.json'), 'utf8'));
  if (dsp.schema !== 1 || !Array.isArray(dsp.posts)) problems.push('dispatches.json: expected { "schema": 1, "posts": [...] }');
  for (const [i, d] of (dsp.posts || []).entries()) {
    const label = `dispatch ${d.id || '#' + (i + 1)}`;
    if (d.status !== 'published') problems.push(`${label}: only published dispatches belong in dispatches.json (drafts stay in the private vault)`);
    if (!Array.isArray(d.images)) problems.push(`${label}: images must be a list (empty when there are none)`);
    if (!String(d.text || '').trim() && !(d.images || []).length && !d.video) problems.push(`${label}: needs its words, a photograph or a video`);
    for (const p of d.images || []) {
      if (!p.image) problems.push(`${label}: a photograph has no image`);
      else checkImage(label, 'public', p.image, ['.jpg', '.webp', '-sm.jpg', '-sm.webp']);
    }
  }
  counts.dispatches = (dsp.posts || []).length;
} catch (e) { if (existsSync(join(root, 'src/data/dispatches.json'))) problems.push(`src/data/dispatches.json: cannot be read (${e.message})`); }

// Two entries must never share one file unless they are the same entry.
{
  const owner = new Map();
  const claim = (who, p) => { if (!p) return; const o = owner.get(p); if (o && o !== who) problems.push(`${p} is used by both ${o} and ${who}`); owner.set(p, who); };
  for (const r of rel?.releases || []) { for (const t of r.tracks || []) claim(`release ${r.slug}`, t.audio); }
  for (const d of dem?.demos || []) claim(`demo ${d.slug}`, d.audio);
}

for (const w of warnings) console.warn('warning: ' + w);
if (problems.length) {
  console.error(`music check: ${problems.length} problem${problems.length === 1 ? '' : 's'}\n  ` + problems.join('\n  '));
  process.exit(1);
}
console.log(`music: ${counts.releases} releases (${counts.onSite} on the site, ${counts.tracks} tracks), ${counts.demos} demos (${counts.demosOnSite} on the site), ${counts.updates} what's-new updates, ${counts.gallery || 0} gallery photographs, ${counts.dispatches || 0} dispatches, ${counts.prayers || 0} prayers; every file present and valid`);
