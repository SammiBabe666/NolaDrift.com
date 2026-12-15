// ─────────────────────────────────────────────────────────────
// MUSIC MANIFESTS — the one source for every release and demo.
//
//   src/data/music/releases.json  → the discography (/discography/, release pages,
//                                    the featured release on /drift/)
//   src/data/music/demos.json     → Demos from the Drift (/demos/)
//   src/data/now-playing.json     → "Now playing in the drift" on the threshold (/):
//                                    source 'featured' (the featured release), 'release' or 'demo'
//                                    with its id, and an optional `line` in place of its description
//
// These files are written by the Nola Drift music admin (the private dashboard).
// They can still be edited by hand: they are plain JSON, newest first.
//
// Every entry has a `status`:
//   published  → on the site
//   scheduled  → on the site from its `date` onwards (the nightly rebuild picks it up)
//   draft      → kept here, not on the site; its files live in private-media/
//   trashed    → removed from the site, kept so it can be restored; files in private-media/
//
// Files for entries on the site live in public/ (so /audio/x.mp3 is public/audio/x.mp3).
// Files for drafts and trashed entries live at the same path under private-media/,
// which is never copied into the built site.
// ─────────────────────────────────────────────────────────────

import { readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(new URL(`./music/${name}`, import.meta.url), 'utf8'));

// "Today" in Nola Drift's time zone, so a release scheduled for a date appears
// with the rebuild that runs just after midnight Eastern time.
// MUSIC_TODAY=YYYY-MM-DD overrides it (tests); MUSIC_SHOW_SCHEDULED=1 shows every
// scheduled entry (admin previews).
export const today = () =>
  process.env.MUSIC_TODAY || new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export const onSite = (x) =>
  x.status === 'published' || (x.status === 'scheduled' && (process.env.MUSIC_SHOW_SCHEDULED === '1' || String(x.date) <= today()));

export const releaseManifest = read('releases.json');
// "Now playing in the drift" on the threshold: which release or demo, and an optional line.
export const nowPlaying = JSON.parse(readFileSync(new URL('./now-playing.json', import.meta.url), 'utf8'));
export const demoManifest = read('demos.json');

export const allReleases = releaseManifest.releases;
export const allDemos = demoManifest.demos;
export const visibleReleases = allReleases.filter(onSite);
export const visibleDemos = allDemos.filter(onSite);
