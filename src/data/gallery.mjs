// ─────────────────────────────────────────────────────────────
// THE GALLERY OF THE DRIFT — the published photographs (the gallery section on /drift/).
//
//   src/data/gallery.json → { "schema": 1, "photos": [...] }, in the order they are shown (first first)
//
// Written by the Gallery Manager in the private music admin. Only photographs that are on the
// site are ever in this file: drafts and trashed photographs (and full-size originals) live in
// the private vault repository, never here (this repository is public on GitHub).
//
// A photograph:
//   id         permanent identity, e.g. "ND-G-001" (never changes, never reused)
//   status     "published"
//   image      /images/gallery/<name>, without an ending: <name>.jpg/.webp (large, ≤ 2000 px on
//              the long side) and <name>-sm.jpg/.webp (≤ 800 px wide) all exist in public/
//   width, height   the large size in pixels
//   caption    her own words, shown beneath it (line breaks kept)
//   alt        optional description for screen readers (the caption is used when empty)
//   date       the day it was added, YYYY-MM-DD
//   createdAt, updatedAt   ISO times
// Every file is checked before each deploy (scripts/music-check.mjs and scripts/check.mjs).
// ─────────────────────────────────────────────────────────────

import { readFileSync, existsSync } from 'node:fs';

const file = new URL('./gallery.json', import.meta.url);
export const galleryManifest = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { schema: 1, photos: [] };
export const allGallery = galleryManifest.photos || [];
export const gallery = allGallery.filter((p) => p.status === 'published');
