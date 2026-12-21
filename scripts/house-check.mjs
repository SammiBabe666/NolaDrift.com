// The House Builder's part of the pre-deploy check (called by check.mjs).
import { readFileSync, existsSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import * as house from '../src/data/house.mjs';
import { NODE_ID, MEDIA_ID } from '../src/house-schema.mjs';
import { houseBody } from '../src/house-render.mjs';
import { contextFor } from '../src/house.mjs';

const START = {
  '.jpg': (b) => b[0] === 0xff && b[1] === 0xd8,
  '.png': (b) => b[0] === 0x89 && b[1] === 0x50,
  '.webp': (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP',
  '.mp3': (b) => b.toString('latin1', 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0),
  '.mp4': (b) => b.toString('latin1', 4, 8) === 'ftyp',
  '.pdf': (b) => b.toString('latin1', 0, 5) === '%PDF-',
  '.zip': (b) => b[0] === 0x50 && b[1] === 0x4b,
  '.epub': (b) => b[0] === 0x50 && b[1] === 0x4b,
  '.docx': (b) => b[0] === 0x50 && b[1] === 0x4b,
  '.txt': (b) => !b.includes(0),
};
export async function houseCheck(dist, base) {
  const problems = [];
  const smap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const gate = readFileSync(join(dist, 'index.html'), 'utf8');
  for (const n of house.nodes) {
    const where = `house ${n.id} “${n.title}”`, path = house.paths.get(n.id), file = join(dist, path, 'index.html');
    if (!NODE_ID.test(n.id)) problems.push(`${where}: bad id`);
    if (!n.publishedAt) problems.push(`${where}: has no publication time (only published pages belong in this repository)`);
    if (!existsSync(file)) { problems.push(`${where}: ${path} was not built`); continue; }
    const h = readFileSync(file, 'utf8');
    if (!h.includes(`"house_page_id":"${n.id}"`)) problems.push(`${where}: ${path} is another page`);
    const hidden = !house.listed(n), inMap = smap.includes(`${base.replace(/\/$/, '')}${path}</loc>`);
    if (hidden === inMap) problems.push(`${where}: ${hidden ? 'is hidden but in the sitemap' : 'is not in the sitemap'}`);
    if (hidden && !/name="robots" content="noindex/.test(h)) problems.push(`${where}: is hidden but search engines may list it`);
    if (n.show.rooms && !gate.includes(`class="room-door" href="${base.replace(/\/$/, '')}${path}"`)) problems.push(`${where}: is not among the rooms of the house on the front page`);
    // the preview templates and the page must be the same drawing
    const words = (x) => x.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
    if (!words(h).includes(words(houseBody(house.docs.get(n.id), contextFor(n))).trim())) problems.push(`${where}: the page is not what the shared renderer draws`);
    for (const m of n.media || []) if (!house.houseMedia.has(m)) problems.push(`${where}: uses ${m}, which is not in the library file`);
  }
  for (const m of house.houseMedia.values()) {
    if (!MEDIA_ID.test(m.id)) problems.push(`house media ${m.id}: bad id`);
    for (const [k, f] of Object.entries(m.files || {})) {
      const p = join(dist, m.base + k), where = `house media ${m.id} ${m.base}${k}`;
      if (!/^\/(?:images|audio|video|downloads)\/house\/[a-z0-9-]+$/.test(m.base) || !START[k.replace(/^-sm/, '')]) { problems.push(`${where}: not an address or type the library may use`); continue; }
      if (!existsSync(p)) { problems.push(`${where}: the file is missing`); continue; }
      const b = Buffer.alloc(32), fd = openSync(p, 'r'); readSync(fd, b, 0, 32, 0); closeSync(fd);
      if (!START[k.replace(/^-sm/, '')](b)) problems.push(`${where}: is not a real ${k.replace(/^-sm/, '').slice(1).toUpperCase()} file`);
      void f;
    }
  }
  console.log(`house: ${house.nodes.length} room${house.nodes.length === 1 ? '' : 's'} and pages from the House Builder (${house.hiddenPaths.length} hidden), ${house.houseMedia.size} library files, ${house.forwards.length} forwarding addresses`);
  return problems;
}
