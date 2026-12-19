// ─────────────────────────────────────────────────────────────
// THE WHISPERS ARCHIVE — the whispers that are in rotation on the threshold.
//
//   src/data/whispers.json → Whispers from the Drift on / (with the built-in lines, src/whispers.mjs)
//
// Written by the Whispers Manager in the private music admin, never by hand and never by the
// build: deploying the site does not touch it, so the archive only ever grows. Only whispers that
// are in rotation are in this file (this repository is public on GitHub). Suggestions waiting for
// review, drafts, resting and rejected whispers, the categories and the settings live in the
// private vault (drafts/whispers.json), with this same shape.
//
// A whisper:
//   id           permanent identity, e.g. "ND-W-001" (never changes, never reused)
//   status       "published" here (in rotation)
//   text         the words, as shown
//   origin       "journal" (found in a Journal entry) or "manual" (added by hand)
//   entry        for "journal": the entry it comes from, e.g. "ND-J-004" (its link and title are
//                looked up in src/data/journal.json, so they follow the entry if it is renamed)
//   original     for "journal": the passage exactly as written in the entry
//   edited       true when `text` differs from `original` (shown as "edited excerpt from …")
//   source, url  optional attribution and link (manual whispers, or to override the entry's)
//   categories   theme names, e.g. ["The Low Way", "Grief & Healing"]
//   createdAt    when it was added to the archive; publishedAt: when it first went into rotation
// ─────────────────────────────────────────────────────────────

import { readFileSync, existsSync } from 'node:fs';

const file = new URL('./whispers.json', import.meta.url);
export const whispersManifest = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { schema: 1, whispers: [] };
export const archiveWhispers = (whispersManifest.whispers || []).filter((w) => w.status === 'published' && String(w.text || '').trim());
