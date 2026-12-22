// ─────────────────────────────────────────────────────────────
// WHAT'S NEW IN THE DRIFT — recent additions across Nola Drift's sites.
//
// The home page (the threshold at /) shows the three newest; /updates/ lists
// them all. Both sort by date, newest first.
//
// The updates themselves are in src/data/updates.json, written by the Nola Drift
// music admin (its "What's New" section). By hand, each entry is:
//   id        a unique name, e.g. 'upd-2026-12-14-ring-ritual'
//   date      'YYYY-MM-DD', the day it went live (Eastern time). An update dated in
//             the future stays hidden until that day (the nightly rebuild shows it).
//   title     a few words
//   text      one sentence, two at most
//   category  one of the keys in `categories` (decides its small sigil and colour)
//   url       where it leads: a path on this site ('/demos/') or a full address
//   image     optional: a picture in public/images/, without .jpg/.webp, that has
//             both versions (e.g. '/images/demos/december-8th-improv-session')
//   alt       describe the picture if there is one
//   links     optional, for a longer announcement: [{ label, url }], shown as buttons. Its text
//             may then have several paragraphs, with a blank line between them
//
// Only list things that are really live. Run `npm test` afterwards: the check
// fails on a bad date, an unknown category, or a link that leads nowhere.
// ─────────────────────────────────────────────────────────────

import { readFileSync } from 'node:fs';
import { today } from './music.mjs';

export { categories } from './update-categories.mjs';

export const updateManifest = JSON.parse(readFileSync(new URL('./updates.json', import.meta.url), 'utf8'));
export const allUpdates = updateManifest.updates;
// The ones on the site: everything dated today or earlier (admin previews show all).
export const updates = allUpdates.filter((u) => process.env.MUSIC_SHOW_SCHEDULED === '1' || String(u.date) <= today());


// Newest first; on the same day, the order written above.
export const sortedUpdates = () =>
  updates.map((u, i) => ({ u, i })).sort((a, b) => b.u.date.localeCompare(a.u.date) || a.i - b.i).map((x) => x.u);
