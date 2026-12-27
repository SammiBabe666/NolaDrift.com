// ─────────────────────────────────────────────────────────────
// ADMIN PREVIEW CHECK — run after the build.
//
//   node scripts/admin-preview-check.mjs
//
// The music admin previews releases in the browser with the modules the build publishes
// at /_admin/ (render-core.mjs, music-pages.mjs …). This proves those standalone modules,
// with nothing but the manifests, produce exactly the music sections of the built pages,
// so a preview always shows what visitors will see.
// ─────────────────────────────────────────────────────────────

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const base = '/' + (process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '') + '/';
const dist = join(root, 'dist');
const admin = join(dist, '_admin');
const core = await import(join(admin, 'render-core.mjs'));
const mp = await import(join(admin, 'music-pages.mjs'));
const { links } = await import(join(admin, 'data/site.mjs'));
const renv = JSON.parse(readFileSync(join(admin, 'render-env.json'), 'utf8'));
const { visibleReleases: rel, visibleDemos: dem } = await import('../src/data/music.mjs');
core.env.ver = (p) => renv.ver[p] || '1';
core.env.base = base.replace(/\/+/g, '/');
core.env.siteUrl = new URL(process.env.SITE_URL || 'https://noladrift.com').origin;

const page = (p) => readFileSync(join(dist, p, 'index.html'), 'utf8');
const problems = [];
const same = (name, html, frag) => { if (!frag || !html.includes(frag)) problems.push(name); };
for (const r of rel) same(`/discography/${r.slug}/`, page(`discography/${r.slug}`), mp.releaseBody(r, rel));
same('/discography/ release grid', page('discography'), (mp.discographyBody(rel, links).match(/<div class="release-grid big">[\s\S]*?<\/div><\/section>/) || [])[0]);
same('/demos/ demo list', page('demos'), (mp.demosBody(dem, renv.demosIntro).match(/<section class="band demo-list"[\s\S]*?\n<\/section>/) || [])[0]);
if (rel.length) {
  same('/drift/ featured release', page('drift'), mp.featuredRelease(rel.find((r) => r.featured) || rel[0]));
  same('/drift/ featured music', page('drift'), mp.featuredMusic(rel, links));
}
{
  const ur = await import(join(admin, 'updates-render.mjs'));
  const { updates } = await import('../src/data/updates.mjs');
  const list = ur.sortUpdates(updates);
  same('/ what’s new', readFileSync(join(dist, 'index.html'), 'utf8'), ur.whatsNewSection(list, 3));
  same('/updates/ list', page('updates'), ur.updatesList(list));
  const { nowPlaying } = await import('../src/data/music.mjs');
  const np = mp.resolveNowPlaying(nowPlaying, rel, dem);
  if (np) same('/ now playing', readFileSync(join(dist, 'index.html'), 'utf8'), mp.nowPlayingSection(np));
}
{
  const jr = await import(join(admin, 'journal-render.mjs'));
  const { journal } = await import('../src/data/journal.mjs');
  same('/journal/ contents', page('journal'), jr.journalIndexBody(journal));
  same('/journal/ cover', page('journal'), jr.journalCover());
  for (const e of journal) same(`/journal/${e.slug}/`, page(`journal/${e.slug}`), jr.journalEntryBody(e, journal));
  const a = readFileSync(join(admin, 'journal-html.mjs'), 'utf8'), b = readFileSync(join(root, 'src/journal-html.mjs'), 'utf8');
  if (a !== b) problems.push('/_admin/journal-html.mjs');
}
{
  const sr = await import(join(admin, 'shrine-render.mjs'));
  const { prayers } = await import('../src/data/shrine.mjs');
  same('/shrine/ altar', page('shrine'), sr.shrineHead());
  same('/shrine/ prayers', page('shrine'), sr.shrineBody(prayers));
  for (const p of prayers) same(`/shrine/${p.slug}/`, page(`shrine/${p.slug}`), sr.prayerBody(p, prayers));
}
{
  const ar = await import(join(admin, 'altar-render.mjs'));
  const { gear } = await import('../src/data/altar.mjs');
  same('/altar/ gear', page('altar'), ar.gearSection(gear));
}
{
  const gr = await import(join(admin, 'gallery-render.mjs'));
  const { gallery } = await import('../src/data/gallery.mjs');
  same('/drift/ gallery', page('drift'), gr.gallerySection(gallery));
}
{
  const dr = await import(join(admin, 'dispatches-render.mjs'));
  const { dispatches } = await import('../src/data/dispatches.mjs');
  same('/ dispatches', readFileSync(join(dist, 'index.html'), 'utf8'), dr.dispatchesSection(dispatches));
  same('/timeline/ posts', page('timeline'), dr.timelineBody(dispatches));
}
if (problems.length) {
  console.error(`admin preview check: the /_admin/ modules no longer match the built pages for:\n  ${problems.join('\n  ')}\nMusic templates must live in src/music-pages.mjs / src/render-core.mjs, not in pages.mjs.`);
  process.exit(1);
}
console.log(`admin preview: /_admin/ modules reproduce ${rel.length + 7} music and what’s-new sections exactly`);
