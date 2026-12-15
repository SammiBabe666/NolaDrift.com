// ─────────────────────────────────────────────────────────────
// WHAT'S NEW IN THE DRIFT — recent additions across Nola Drift's sites.
//
// The home page (the threshold at /) shows the three newest; /updates/ lists
// them all. Order here doesn't matter: both sort by date, newest first.
//
// To add an update, copy one block below and change it:
//   date      'YYYY-MM-DD', the day it went live (Eastern time)
//   title     a few words
//   text      one sentence, two at most
//   category  one of the keys in `categories` (decides its small sigil and colour)
//   url       where it leads: a path on this site ('/demos/') or a full address
//   image     optional: a picture in public/images/, without .jpg/.webp, that has
//             both versions (e.g. '/images/demos/december-8th-improv-session')
//   alt       describe the picture if there is one
//
// Only list things that are really live. Run `npm test` afterwards: the check
// fails on a bad date, an unknown category, or a link that leads nowhere.
// ─────────────────────────────────────────────────────────────

export const categories = {
  music: { label: 'music', glyph: '♪' },
  project: { label: 'creative project', glyph: '✶' },
  daily: { label: 'daily drift', glyph: '☾' },
  archive: { label: 'archive', glyph: '❖' },
  writing: { label: 'the low way', glyph: '✠' },
  tools: { label: 'tools & experiments', glyph: '⚙' },
  site: { label: 'website', glyph: '◇' },
};

export const updates = [
  {
    date: '2026-12-14',
    title: 'Ring Ritual 1.2.1: written from scratch',
    text: 'After a self-audit, the parts of Ring Ritual that followed Teenage Engineering’s own loop tool too closely have been rewritten from scratch, so it now holds no TE code or wording, with its own rules for counting bars and suggesting loops. Your loop files come out exactly the same as before.',
    category: 'tools',
    url: 'https://github.com/SammiBabe666/nola-drift-ring-ritual/blob/main/COMPLIANCE.md',
  },
  {
    date: '2026-12-14',
    title: 'Ring Ritual 1.2.0: the USB Configurator',
    text: 'Ring Ritual now works in two stages: prepare your loops, then configure your USB with a new companion tool that writes the K.O.-AMP 35 USB drive’s playback settings file (autoplay, shuffle, playmode and volume) in plain words, no JSON needed. It makes clear these are one shared set of settings for the whole drive, not a setting per loop, and it’s out now for macOS, Windows and the browser.',
    category: 'tools',
    url: 'https://fx.noladrift.com/ring-ritual.html#stages',
  },
  {
    date: '2026-12-14',
    title: 'Nola Drift Ring Ritual 1.1.0',
    text: 'A new creative tool has entered the Drift: Ring Ritual (first released as Offline Loopset), an independent offline audio tool for macOS, Windows and the browser that turns your own tracks into 48 kHz loops ready to copy onto the 16GB USB drive that Teenage Engineering sells for the EP-35 K.O.-AMP, so they play and loop straight from the drive. Version 1.1.0 brings its new name to the desktop editions.',
    category: 'tools',
    url: 'https://fx.noladrift.com/ring-ritual.html',
    image: '/images/loopset',
    alt: 'Ring Ritual: cream keys on a charcoal panel beside a green phosphor screen, where a waveform shows one loop marked in violet',
  },
  {
    date: '2026-12-13',
    title: 'The Low Way: The Parallel Manuscript',
    text: 'One philosophy, two written forms. Read The Low Way in English, in Drift Glyphs, or side by side, and take any edition with you as a PDF.',
    category: 'writing',
    url: '/the-low-way/',
  },
  {
    date: '2026-12-13',
    title: 'The Drift Decoder',
    text: 'A written language has been living beneath the surface of the Drift. Learn its glyphs, read the messages left around this site, and write your own.',
    category: 'project',
    url: '/decoder/',
  },
  {
    date: '2026-12-13',
    title: 'Drift Glyphs, a font in my own hand',
    text: 'The alphabet of the Drift as a real typeface: install it, type on an ordinary keyboard, and write in the language of the Drift anywhere.',
    category: 'tools',
    url: '/decoder/#font-studio',
  },
  {
    date: '2026-12-12',
    title: 'New demo: December 12 session mix',
    text: 'A fresh session mix from December 12, a rough recording straight off the desk.',
    category: 'music',
    url: '/demos/',
    image: '/images/demos/december-12-session-mix',
    alt: 'The desk in the dark during the December 12 session: a sampler with medieval keycaps, a K.O. Sidekick stereo mixer with its screen glowing, the OP-XY lit up blue, and a small white pocket unit, with cables piled behind',
  },
  {
    date: '2026-12-12',
    title: 'My Workshop on the FX Mic Hub',
    text: 'Save, version and back up everything you make for the EP-2350 in one place, and every tool now checks your configurations with the new FX Stability Guard so they can\'t feed back or run away.',
    category: 'tools',
    url: 'https://fx.noladrift.com/workshop.html',
  },
  {
    date: '2026-12-10',
    title: 'The Observatory',
    text: 'A living map of the Drift: the instruments, experiments, ideas and archives, and the threads between them. Follow a star and see where it leads.',
    category: 'site',
    url: '/observatory/',
  },
  {
    date: '2026-12-10',
    title: 'The Nola Drift Field Guide',
    text: 'A field manual for the curious and the wandering: the philosophy, places, symbols and language of the Drift. Read it here, or take it with you as a PDF or EPUB.',
    category: 'writing',
    url: '/field-guide/',
    image: '/images/field-guide/cover-wordmark',
    alt: 'The Nola Drift blackletter wordmark over a medieval illumination of a bell tower, a walled garden and a woman in a white veil',
  },
  {
    date: '2026-12-10',
    title: 'Share cards for every daily page',
    text: 'Any omen or experiment can now be shared as an image card, saved as a PNG, or copied with its own link.',
    category: 'daily',
    url: 'https://daily.noladrift.com/',
  },
  {
    date: '2026-12-11',
    title: 'Two new demos from December 11',
    text: 'A sound exploration and a sound experiment, both rough recordings straight off the desk.',
    category: 'music',
    url: '/demos/',
  },
  {
    date: '2026-12-09',
    title: 'The Daily Drift moves to daily.noladrift.com',
    text: 'One omen and one experiment every day, from 999 of each, with a calendar of every past day, now at its own address.',
    category: 'daily',
    url: 'https://daily.noladrift.com/',
  },
  {
    date: '2026-12-08',
    title: 'Demos from the drift',
    text: 'Rough recordings straight off the desk, starting with the December 8th improv session.',
    category: 'music',
    url: '/demos/',
    image: '/images/demos/december-8th-improv-session',
    alt: 'The desk mid-session: a Roland P-6 glowing red beside the EP-2350, an OP-XY and an OP-1',
  },
  {
    date: '2026-12-08',
    title: 'The FX Mic Hub moves to fx.noladrift.com',
    text: 'The EP–2350 effects workshop now lives at its own address on this domain. Old links still arrive.',
    category: 'tools',
    url: 'https://fx.noladrift.com/',
  },
  {
    date: '2026-12-07',
    title: 'Other Works in the Workshop',
    text: 'Hurdy Gurdy, Project Erdtree, Daath and The Bronze Choir: instrument development beyond the releases.',
    category: 'project',
    url: '/workshop/#other-works',
  },
  {
    date: '2026-12-07',
    title: 'The Low Way: the three foundations',
    text: 'Parts IX to XV join the manifesto, on the page and in the free PDF and EPUB.',
    category: 'writing',
    url: '/the-low-way/#ethics-of-the-low-way',
  },
  {
    date: '2026-12-05',
    title: 'The Daily Drift begins',
    text: 'The first daily omen and experiment surfaced on 5 December.',
    category: 'daily',
    url: 'https://daily.noladrift.com/day/2026-12-05/',
  },
];

// Newest first; on the same day, the order written above.
export const sortedUpdates = () =>
  updates.map((u, i) => ({ u, i })).sort((a, b) => b.u.date.localeCompare(a.u.date) || a.i - b.i).map((x) => x.u);
