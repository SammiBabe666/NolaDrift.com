// ─────────────────────────────────────────────────────────────
// WHISPERS FROM THE DRIFT — on the threshold
//
// Short lines of hers, each linked back to where it comes from. Two sources, one list:
//   · the built-in lines, already on the site: the highlighted lines of the Drift page
//     (src/data/drift.mjs, the paragraphs that start with "> ") and the six lines of The Low Way;
//   · the archive (src/data/whispers.json): passages from her Journal and lines she added herself,
//     curated in the Whispers Manager of the music admin. It grows; nothing here rewrites it.
// The built-in lines come first, so without JavaScript the same first three are shown.
// The same words are never listed twice.
//
// With JavaScript one is shown at a time, chosen at random from those that browser hasn't seen
// lately, and "another whisper" does the same. It never changes by itself, so nothing moves while
// someone is reading. Templates and the script: src/whispers-render.mjs.
// ─────────────────────────────────────────────────────────────

import { drift, tenets } from './data/drift.mjs';
import { rooms } from './data/rooms.mjs';
import { journal } from './data/journal.mjs';
import { archiveWhispers } from './data/whispers.mjs';
import { whispersSection, whispersScript } from './whispers-render.mjs';

export { whispersScript };

// Which room each section of the Drift page belongs to.
const from = { artist: 'artist', lowWay: 'lowWay', sound: 'sound', altar: 'altar', workshop: 'workshop', tarot: 'tarot', archive: 'archive' };
const roomLine = (key) => { const r = rooms[key]; return { href: r.path, from: r.name.replace(/^The /, 'the ').toLowerCase() }; };

// Words compared without case, punctuation or curly/straight quote differences.
export const sameWords = (t) => String(t).toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

function builtIn() {
  const out = [];
  for (const [section, room] of Object.entries(from)) {
    const lines = drift[section].text.filter((t) => t.startsWith('> ')).map((t) => t.slice(2));
    // Consecutive highlighted lines belong together (The Low Way closes with two).
    if (lines.length) out.push({ text: lines.join(' '), ...roomLine(room) });
  }
  for (const t of tenets) out.push({ text: t, ...roomLine('lowWay') });
  return out;
}

// One whisper from the archive, ready for the templates; null if it can't be shown properly.
export function fromArchive(w, entries = journal) {
  const text = String(w.text || '').replace(/\s+/g, ' ').trim();
  if (!text) return null;
  let href = w.url || '', label = w.source || '';
  if (w.origin === 'journal' || w.entry) {
    const e = entries.find((x) => x.id === w.entry);
    if (!e) return null; // its entry is not on the site (the admin rests such whispers; this is a safeguard)
    href ||= `/journal/${e.slug}/`;
    label ||= `the journal, “${e.title}”`;
  }
  return { text, href, from: label || 'nola drift', edited: !!w.edited, id: w.id };
}

export function whisperList() {
  const out = builtIn();
  const have = new Set(out.map((w) => sameWords(w.text)));
  for (const w of archiveWhispers) {
    const item = fromArchive(w);
    if (!item || have.has(sameWords(item.text))) continue;
    have.add(sameWords(item.text));
    out.push(item);
  }
  return out;
}

export const whispers = () => whispersSection(whisperList());
