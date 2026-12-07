// Refresh the FX Mic Hub figures used on NolaDrift.com.
//
//   node scripts/sync-hub-stats.mjs                       → reads the live hub
//   node scripts/sync-hub-stats.mjs ../unofficial-TE-FX-mic-hub   → reads a local copy
//
// The hub keeps one list of every published collection, assistant/collections.js
// (its Installation Assistant, Download All button and collection cards all read it).
// This script reads that same list, counts it with the rules below, and writes
// src/data/hub-collections.json. The website build only ever reads that committed
// file, so the site never depends on the hub being reachable while it builds.
//
// If the hub can't be reached, or its list looks wrong, nothing is written and
// the last good snapshot stays in place (exit code 0, with a warning), unless
// --strict is given (exit code 1).
//
// Counting rules (the same ones the hub's own front page uses):
//   collection  an entry with an id, a name, a download and at least one valid pack
//   pack        an entry with an id, a name, a configName and 1–4 presets
//   effect      a preset slot that applies an effect. A "clean signal" slot
//               (no effect, only there so samples still play) is not an effect.
//   sample      a sound on the white button: one per play mode listed for the pack
// Anything that fails these rules is left out of every count and reported.
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import vm from 'node:vm';

const LIVE = 'https://sammibabe666.github.io/unofficial-TE-FX-mic-hub/assistant/collections.js';
const OUT = new URL('../src/data/hub-collections.json', import.meta.url);
const args = process.argv.slice(2);
const strict = args.includes('--strict');
const src = args.find((a) => !a.startsWith('--')) || LIVE;

const fail = (msg) => {
  console.warn(`hub stats: ${msg}. Keeping the existing snapshot.`);
  process.exit(strict ? 1 : 0);
};

async function readSource() {
  if (/^https?:/.test(src)) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(src + (src.includes('?') ? '&' : '?') + 't=' + Date.now(), { signal: ctl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.text();
    } finally { clearTimeout(timer); }
  }
  const p = existsSync(src) && statSync(src).isDirectory() ? join(src, 'assistant', 'collections.js') : src;
  return readFileSync(resolve(p), 'utf8');
}

// Run the hub's data file in an empty sandbox: no require, no network, no timers.
function evaluate(code) {
  const sandbox = { self: {} };
  vm.runInNewContext(code, sandbox, { timeout: 1000 });
  return sandbox.self.ND_COLLECTIONS;
}

const isStr = (s) => typeof s === 'string' && s.trim().length > 0;
const CLEAN = /^clean( signal)?$/i;

function count(list) {
  const problems = [];
  const collections = [];
  for (const c of Array.isArray(list) ? list : []) {
    if (!c || !isStr(c.id) || !isStr(c.name) || !isStr(c.download)) { problems.push(`collection ${c && c.id ? c.id : '?'}: missing id, name or download`); continue; }
    const packs = [];
    for (const p of Array.isArray(c.packs) ? c.packs : []) {
      const presets = Array.isArray(p && p.presets) ? p.presets.filter(isStr) : [];
      if (!p || !isStr(p.id) || !isStr(p.name) || !isStr(p.configName) || presets.length < 1 || presets.length > 4) { problems.push(`${c.id}/${p && p.id ? p.id : '?'}: not a valid pack`); continue; }
      const samples = Array.isArray(p.playmodes) ? Math.min(4, p.playmodes.filter(isStr).length) : 0;
      packs.push({ id: p.id, name: p.name, effects: presets.filter((x) => !CLEAN.test(x.trim())).length, cleanSlots: presets.filter((x) => CLEAN.test(x.trim())).length, samples });
    }
    if (!packs.length) { problems.push(`collection ${c.id}: no valid packs`); continue; }
    collections.push({ id: c.id, name: c.name, page: isStr(c.page) ? c.page : null, packs });
  }
  return { collections, problems };
}

let code;
try { code = await readSource(); } catch (e) { fail(`could not read ${src} (${e.message})`); }
let list;
try { list = evaluate(code); } catch (e) { fail(`could not read the collection list (${e.message})`); }
const { collections, problems } = count(list);
if (!collections.length) fail('the hub list has no valid collections');
problems.forEach((p) => console.warn('  skipped: ' + p));

const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null;
const totals = {
  collections: collections.length,
  packs: collections.reduce((n, c) => n + c.packs.length, 0),
  effects: collections.reduce((n, c) => n + c.packs.reduce((m, p) => m + p.effects, 0), 0),
  samples: collections.reduce((n, c) => n + c.packs.reduce((m, p) => m + p.samples, 0), 0),
};
// A sudden drop to less than half is far more likely to be a broken file than real.
if (prev && prev.totals && totals.collections < prev.totals.collections / 2) fail(`only ${totals.collections} collections found (was ${prev.totals.collections})`);

const same = prev && JSON.stringify(prev.collections) === JSON.stringify(collections);
const snapshot = {
  note: 'Generated by scripts/sync-hub-stats.mjs from the FX Mic Hub (assistant/collections.js). Do not edit by hand.',
  source: LIVE,
  syncedAt: same ? prev.syncedAt : new Date().toISOString().slice(0, 10),
  totals,
  collections,
};
writeFileSync(OUT, JSON.stringify(snapshot, null, 1) + '\n');
console.log(`hub stats: ${totals.collections} collections · ${totals.packs} packs · ${totals.effects} effects · ${totals.samples} samples${same ? ' (unchanged)' : ' (updated)'}`);
