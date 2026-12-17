// ─────────────────────────────────────────────────────────────
// THE JOURNAL — the published entries.
//
//   src/data/journal.json → /journal/ (the contents) and /journal/<slug>/ (one page per entry)
//
// Written by the Journal Manager in the private music admin. Only entries that are on the site
// are ever in this file: drafts, unpublished and trashed entries, and every earlier version,
// live in the private vault repository, never here (this repository is public on GitHub).
//
// An entry:
//   id           permanent identity, e.g. "ND-J-001" (never changes, never reused)
//   number       the same number (1, 2, 3…)
//   status       "published", or "scheduled" (on the site from its date onwards)
//   date         publication date, YYYY-MM-DD
//   title, subtitle (optional), slug (its address: /journal/<slug>/)
//   formerSlugs  earlier addresses; each forwards to the current one
//   summary      a sentence or two for the contents and for search engines
//   content      the writing, as clean HTML (see src/journal-html.mjs for what is allowed)
//   category, tags (optional)
//   image, imageAlt               optional featured picture (/images/journal/<…> + .jpg/.webp, 1200×800)
//   socialImage, socialAlt        optional sharing picture (/images/journal/<…>.jpg, 1200×630)
//   seoTitle, seoDescription      optional overrides for search results and sharing
//   createdAt, updatedAt          ISO times
// ─────────────────────────────────────────────────────────────

import { readFileSync, existsSync } from 'node:fs';
import { today } from './music.mjs';
import { sortJournal } from '../journal-render.mjs';

const file = new URL('./journal.json', import.meta.url);
export const journalManifest = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { schema: 1, entries: [] };
export const allJournal = journalManifest.entries || [];
export const journalOnSite = (e) =>
  e.status === 'published' || (e.status === 'scheduled' && (process.env.MUSIC_SHOW_SCHEDULED === '1' || String(e.date) <= today()));
// Oldest first: the order of the book. Entry n is the n-th page.
export const journal = sortJournal(allJournal.filter(journalOnSite));
