// ─────────────────────────────────────────────────────────────
// DISCOGRAPHY
// The releases themselves are in src/data/music/releases.json (newest first),
// written by the Nola Drift music admin. See src/data/music.mjs for how it works.
// A page is created automatically at /discography/<slug>/ for every release on the site.
//
//   bandcampId  → the number from Bandcamp's Share/Embed → "album=NUMBER"
//   cover       → '/images/name' with name.webp + name.jpg in public/images/ (700×700)
//   audio       → an MP3 in public/audio/ — tracks with audio get the site player
//   description → set `placeholder: true` while waiting for the artist
// ─────────────────────────────────────────────────────────────

import { visibleReleases } from './music.mjs';

export const releases = visibleReleases;

// Names shown on listening buttons (also used by the admin preview).
export { linkLabels } from './link-labels.mjs';
