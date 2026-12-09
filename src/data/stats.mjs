// ─────────────────────────────────────────────────────────────
// SITE STATISTICS — the one place numbers on the site come from.
// Never type a count into a page: import it from here.
//
//   hub       FX Mic Hub collections, packs, effects and samples, from
//             src/data/hub-collections.json (refreshed from the hub by
//             scripts/sync-hub-stats.mjs; the deploy workflow does it daily)
//   releases  published releases and tracks, from src/data/releases.mjs
//   tarot     cards in the Tarot Room deck
//
// Each figure is null if its source is missing or unreadable; pages then
// leave the number out instead of guessing.
// ─────────────────────────────────────────────────────────────
import { readFileSync, existsSync } from 'node:fs';
import { releases } from './releases.mjs';

const readJSON = (rel) => {
  const f = new URL(rel, import.meta.url);
  try { return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; } catch { return null; }
};
const posInt = (n) => (Number.isInteger(n) && n > 0 ? n : null);

// ── FX Mic Hub ──
const snap = readJSON('./hub-collections.json');
const hubCollections = Array.isArray(snap?.collections) ? snap.collections.filter((c) => c && c.id && c.name && Array.isArray(c.packs) && c.packs.length) : [];
const sum = (f) => hubCollections.reduce((n, c) => n + c.packs.reduce((m, p) => m + (posInt(f(p)) || 0), 0), 0);
export const hubStats = hubCollections.length
  ? {
      collections: hubCollections.length,
      packs: hubCollections.reduce((n, c) => n + c.packs.length, 0),
      effects: sum((p) => p.effects),
      samples: sum((p) => p.samples),
      list: hubCollections,
      syncedAt: snap.syncedAt || null,
    }
  : null;

// ── Music ── (a release counts once it has a date and at least one track)
const published = releases.filter((r) => r.date && Array.isArray(r.tracks) && r.tracks.length);
export const musicStats = {
  releases: published.length,
  tracks: published.reduce((n, r) => n + r.tracks.length, 0),
  albums: published.filter((r) => /album/i.test(r.type)).length,
  singles: published.filter((r) => /single/i.test(r.type)).length,
};

// ── Tarot ── (the Daily Drift lives in its own repository, the-daily-drift-tool)
const tarotDeck = readJSON('../../public/data/tarot.json');
export const tarotStats = { cards: posInt(tarotDeck?.cards?.length) };

// ── Words ──
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
// 13 → "thirteen", 106 → "106"; Capitalised with { cap: true }.
export const numberWord = (n, { cap = false } = {}) => {
  const w = WORDS[n] ?? String(n);
  return cap ? w.charAt(0).toUpperCase() + w.slice(1) : w;
};
// "13 collections" / "1 collection"; returns '' when the number is unknown.
export const count = (n, one, many = one + 's', { words = false, cap = false } = {}) =>
  n == null ? '' : `${words ? numberWord(n, { cap }) : n} ${n === 1 ? one : many}`;
