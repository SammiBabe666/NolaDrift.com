// ─────────────────────────────────────────────────────────────
// THE SHRINE OF THE OLD ONES — the published prayers.
//
//   src/data/shrine.json → /shrine/ (the room) and /shrine/<slug>/ (one page per prayer)
//
// Written by the Prayer Manager in the private music admin, in the order the prayers are shown.
// Only prayers that are on the site are ever in this file: drafts and trashed prayers (and the
// full-size originals of photographs) live in the private vault repository, never here (this
// repository is public on GitHub).
//
// A prayer:
//   id           permanent identity, e.g. "ND-P-001" (never changes, never reused)
//   status       "published", or "scheduled" (on the site from its date onwards)
//   founding     true on the one founding prayer: always first, always on the site
//   title, subtitle (optional), slug (its address, fixed once it has been on the site)
//   date         publication date, YYYY-MM-DD (only changes when she changes it)
//   text         the prayer, exactly as written: a blank line starts a new verse, a single line
//                break is kept as a line
//   closing      optional: how it is signed
//   intro        optional: a few words of introduction, shown before it
//   dedication   optional: one line, shown under the title
//   deities      optional: the names it addresses, in her order
//   image, width, height, alt   optional photograph: /images/prayers/<name>, without an ending;
//                <name>.jpg/.webp and <name>-sm.jpg/.webp exist (made like the Gallery's)
//   audio, seconds              optional recording: /audio/prayers/<name>.mp3 or .m4a
//   createdAt, updatedAt        ISO times
// Every file is checked before each deploy (scripts/music-check.mjs and scripts/check.mjs).
// ─────────────────────────────────────────────────────────────

import { readFileSync, existsSync } from 'node:fs';
import { today } from './music.mjs';

const file = new URL('./shrine.json', import.meta.url);
export const shrineManifest = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { schema: 1, prayers: [] };
export const allPrayers = shrineManifest.prayers || [];
export const prayerOnSite = (p) =>
  p.status === 'published' || (p.status === 'scheduled' && (process.env.MUSIC_SHOW_SCHEDULED === '1' || String(p.date) <= today()));
export const prayers = allPrayers.filter(prayerOnSite);
