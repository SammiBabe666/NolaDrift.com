// ─────────────────────────────────────────────────────────────
// DISPATCHES FROM THE DRIFT — her published status updates: the newest is on the threshold (/),
// all of them on The Timeline (/timeline/).
//
//   src/data/dispatches.json → { "schema": 1, "posts": [...] }, in the order they are shown
//                              (newest first; she can change the order in the admin)
//
// Written by the Dispatches manager in the private music admin. Only published posts are ever
// in this file: drafts and trashed posts (and full-size originals of their photographs) live in
// the private vault repository, never here (this repository is public on GitHub).
//
// A dispatch:
//   id            permanent identity, e.g. "ND-D-001" (never changes, never reused)
//   status        "published"
//   text          her own words, exactly (line breaks and emojis kept); may be empty when
//                 there are photographs
//   images        [] or up to ten photographs, each:
//                   image    /images/dispatches/<name>, without an ending: <name>.jpg/.webp (large,
//                            ≤ 2000 px on the long side) and <name>-sm.jpg/.webp (≤ 800 px wide)
//                   width, height   the large size in pixels
//                   caption  optional, shown beneath it
//                   alt      optional description for screen readers
//   publishedAt   ISO time it first went on the site (shown on the post, Eastern time)
//   createdAt, updatedAt   ISO times
// Every file is checked before each deploy (scripts/music-check.mjs and scripts/check.mjs).
// Room for later (video, reactions, comments): new optional fields on a post; nothing else changes.
// ─────────────────────────────────────────────────────────────

import { readFileSync, existsSync } from 'node:fs';

const file = new URL('./dispatches.json', import.meta.url);
export const dispatchManifest = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { schema: 1, posts: [] };
export const allDispatches = dispatchManifest.posts || [];
export const dispatches = allDispatches.filter((d) => d.status === 'published');
