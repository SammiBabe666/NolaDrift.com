// ─────────────────────────────────────────────────────────────
// THE HOUSE BUILDER — the published rooms and pages.
//
//   src/data/house/index.json        every published room and page, in order, in short form;
//                                    the order of all the rooms; addresses that forward
//   src/data/house/pages/<id>.json   one file per room or page: everything on it
//   src/data/house/media.json        the library files those pages use
//
// Written by the House Builder in the private admin. Only what is on the site is ever here:
// drafts, archived pages, earlier versions and unused files live in the private vault, never
// in this repository (it is public on GitHub). With no files here, the site is as it was.
// ─────────────────────────────────────────────────────────────

import { readFileSync, existsSync } from 'node:fs';
import { rooms, roomOrder } from './rooms.mjs';
import { makeHouse, pathsOf, isListed, childrenOf, treeProblems } from '../house-schema.mjs';
import { cleanJournalHtml, safeHref } from '../journal-html.mjs';

const read = (f, d) => { const u = new URL('./house/' + f, import.meta.url); return existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : d; };
export const schema = makeHouse({ cleanHtml: cleanJournalHtml, safeHref });

export const houseIndex = read('index.json', { schema: 1, nodes: [], roomOrder: [], redirects: [], retired: [] });
export const houseMedia = new Map((read('media.json', { media: [] }).media || []).map((m) => [m.id, m]));
export const nodes = houseIndex.nodes || [];
export const redirects = houseIndex.redirects || [];
export const retired = houseIndex.retired || [];

// The rooms made in code that can hold pages: those with a page of their own on this site, whose
// inner addresses nothing else uses (releases, Journal entries and the Observatory have their own).
const OWN_INSIDE = new Set(['discography', 'journal', 'observatory', 'shrine']);
export const hostRooms = Object.entries(rooms).filter(([k, r]) => !r.href && !r.path.includes('#') && !OWN_INSIDE.has(k)).map(([key, r]) => ({ key, name: r.name, path: r.path, note: r.note }));
export const builtin = new Map(hostRooms.map((r) => [r.key, r]));

export const docs = new Map();
for (const n of nodes) {
  const d = read(`pages/${n.id}.json`, null);
  if (!d) throw new Error(`house: ${n.id} “${n.title}” is in the index but its page file is missing`);
  if (JSON.stringify(schema.cleanDoc(d)) !== JSON.stringify(d)) throw new Error(`house: ${n.id} “${n.title}” contains something that is not allowed (src/house-schema.mjs). Save it again from the House Builder.`);
  if (JSON.stringify(schema.summaryOf(d)) !== JSON.stringify(n)) throw new Error(`house: ${n.id} “${n.title}” differs from its line in the index. Publish it again from the House Builder.`);
  docs.set(n.id, d);
}
export const paths = pathsOf(nodes, builtin);
{
  const wrong = treeProblems(nodes, builtin);
  if (wrong.length) throw new Error('house: ' + wrong.join('\nhouse: '));
}
export const byId = new Map(nodes.map((n) => [n.id, n]));
export const listed = (n) => isListed(n, nodes);
export const hiddenPaths = nodes.filter((n) => !listed(n)).map((n) => paths.get(n.id));

const door = (n) => ({ id: n.id, type: n.type, title: n.title, subtitle: n.subtitle, description: n.description, symbol: n.symbol, path: paths.get(n.id) });
export const shown = (place) => nodes.filter((n) => n.show?.[place]).map(door);
export const insideOf = (parent) => childrenOf(nodes, parent).filter((n) => n.show?.parent).map(door);
export const insideRoom = (path) => { const r = hostRooms.find((x) => x.path === path); return r ? insideOf('room:' + r.key) : []; };
export const parentOf = (n) => {
  if (!n.parent) return null;
  if (n.parent.startsWith('room:')) { const r = builtin.get(n.parent.slice(5)); return { title: r.name, path: r.path }; }
  const p = byId.get(n.parent);
  return { title: p.title, path: paths.get(p.id) };
};
export const nameAt = (path) => { for (const [id, p] of paths) if (p === path) return byId.get(id).title; return Object.values(rooms).find((r) => !r.href && r.path === path)?.name || ''; };

// Every room in the order she gave them; rooms she has not placed keep the order they had
// (new ones just before Contact, which closes the list).
export function allRoomKeys() {
  const mine = shown('rooms').map((n) => n.id);
  const known = new Set([...roomOrder, ...mine]);
  const placed = (houseIndex.roomOrder || []).filter((k) => known.has(k));
  if (!placed.length) { const i = roomOrder.indexOf('contact'); return i < 0 ? [...roomOrder, ...mine] : [...roomOrder.slice(0, i), ...mine, ...roomOrder.slice(i)]; }
  const rest = [...known].filter((k) => !placed.includes(k));
  const end = placed.indexOf('contact') === placed.length - 1 ? placed.length - 1 : placed.length;
  return [...placed.slice(0, end), ...rest, ...placed.slice(end)];
}
export const houseRoom = (key) => { const n = byId.get(key); return n ? { ...door(n), name: n.title, note: n.subtitle || n.description || '' } : null; };

// Addresses that used to be hers and forward to where the page lives now.
export const forwards = redirects.map((r) => ({ from: r.from, to: paths.get(r.to), title: byId.get(r.to)?.title })).filter((r) => r.to && r.to !== r.from && ![...paths.values()].includes(r.from));
