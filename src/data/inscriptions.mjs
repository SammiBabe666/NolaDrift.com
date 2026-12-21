// ─────────────────────────────────────────────────────────────
// The hidden inscriptions: every message written in the Drift Glyph Alphabet around
// noladrift.com, in one place. Add, edit, move or hide one here; no page needs rewriting.
// The glyphs are made from `message` by the same engine as the Decoder, at build time.
// The English never leaves this file: pages and /data/drift-inscriptions.json carry glyphs only.
//
// Fields
//   id          unique, lowercase-with-hyphens; used in links and analytics (message_id)
//   message     the English. Letters, numbers and . , ? ! ' - : ; " plus {open} {close} {seal} {pause}
//   page        the page's address, e.g. '/the-low-way/' ('/' is the threshold)
//   slot        where on the page:
//                 'hero'          in place of the line of glyphs under the page title
//                 'end'           at the very end of the page, before the footer
//                 'footer'        in place of the line of glyphs in the footer (threshold: its foot)
//                 'after:ID'      just after the element with id="ID" (e.g. a heading)
//                 'before:ID'     just before it
//   discovery   how a visitor finds it (also how it shows):
//                 'visible'       plainly there; found when it has been on screen a moment
//                 'hover'         there but faint; found when pointed at, focused or tapped
//                 'veiled'        almost invisible until its section is hovered or focused
//   visibility  'live' (on its page and in the Decoder's archive) · 'page' (on its page only)
//               · 'archive' (only in the Decoder's archive) · 'hidden' (nowhere; kept for later)
//   script      'northern' writes it in the Northern dialect and keeps it in that decoder's archive
//               ({start} {line} {cross} {hang} instead of the marks above); left out: the first script
//   hint        optional: where the archive says it was found (shown in the Decoder)
// ─────────────────────────────────────────────────────────────

export const inscriptions = [
  { id: 'threshold-one-world', message: 'Both belong to the same world.', page: '/', slot: 'footer', discovery: 'hover', visibility: 'live', hint: 'At the foot of the threshold, between the two doors.' },
  { id: 'decoder-welcome', message: 'Welcome, reader.', page: '/decoder/', slot: 'hero', discovery: 'visible', visibility: 'page' },
  { id: 'low-way-boundaries', message: 'Compassion does not require abandoning boundaries.', page: '/the-low-way/', slot: 'after:h-coven', discovery: 'hover', visibility: 'live', hint: 'Beside the Coven of the Drift, in The Low Way.' },
  { id: 'low-way-rest', message: 'Rest is not surrender.', page: '/the-low-way/', slot: 'after:joy', discovery: 'veiled', visibility: 'live', hint: 'Somewhere near rest and joy, in The Low Way.' },
  { id: 'low-way-becoming', message: 'Becoming is a sacred act.', page: '/the-low-way/', slot: 'after:becoming', discovery: 'veiled', visibility: 'live', hint: 'In The Low Way, where it speaks of becoming yourself.' },
  { id: 'altar-coexist', message: 'Darkness and beauty can coexist.', page: '/altar/', slot: 'hero', discovery: 'visible', visibility: 'live', hint: 'Under the title of the Altar.' },
  { id: 'tarot-grace', message: 'Grief can teach grace.', page: '/tarot/', slot: 'end', discovery: 'veiled', visibility: 'live', hint: 'At the bottom of the Tarot Room, after the cards.' },
  { id: 'field-guide-smaller', message: 'You do not have to become smaller to be loved.', page: '/field-guide/', slot: 'end', discovery: 'hover', visibility: 'live', hint: 'On the last page of the Field Guide.' },
  { id: 'drift-joy', message: 'Joy is an act of resistance.', page: '/drift/', slot: 'footer', discovery: 'hover', visibility: 'live', hint: 'In the footer of the Drift.' },
  { id: 'sound-noise', message: 'Make your own noise.', page: '/sound/', slot: 'hero', discovery: 'visible', visibility: 'live', hint: 'Under the title of the Sound.' },
  { id: 'discography-remembers', message: 'The Drift remembers.', page: '/discography/', slot: 'hero', discovery: 'visible', visibility: 'live', hint: 'Under the title of the archive of sound.' },
  { id: 'demos-ember', message: 'Tend the ember.', page: '/demos/', slot: 'hero', discovery: 'visible', visibility: 'live', hint: 'Under the title of the Demos.' },
  { id: 'artist-become', message: 'Become yourself.', page: '/artist/', slot: 'footer', discovery: 'hover', visibility: 'live', hint: 'In the footer, on the artist’s page.' },
  { id: 'archive-unfinished', message: 'Nothing here is finished. Neither are you.', page: '/archive/', slot: 'end', discovery: 'veiled', visibility: 'live', hint: 'At the very end of the Archive.' },
  { id: 'lost-keep-walking', message: 'Keep walking.', page: '/404.html', slot: 'hero', discovery: 'visible', visibility: 'live', hint: 'On a page that drifted away.' },
  // Only in the Decoder's archive, waiting to be read
  { id: 'archive-carry', message: 'Carry it differently.', visibility: 'archive', hint: 'Kept in the archive.' },
  { id: 'archive-begun', message: 'If you can read this, you have already begun.', visibility: 'archive', hint: 'Kept in the archive.' },
  { id: 'archive-static', message: 'The static is listening. Say something kind.', visibility: 'archive', hint: 'Kept in the archive.' },
  { id: 'archive-oracle', message: '{open} The oracle does not predict. It reflects. {close}', visibility: 'archive', hint: 'Kept in the archive.' },
  // In the Northern dialect: the archive of /decoder/northern/. The words are from The Low Way.
  { id: 'northern-welcome', script: 'northern', message: 'Welcome, reader.', page: '/decoder/northern/', slot: 'hero', discovery: 'visible', visibility: 'page' },
  { id: 'northern-flame', script: 'northern', message: 'A small flame is still a flame.', visibility: 'archive', hint: 'Kept in the north.' },
  { id: 'northern-roots', script: 'northern', message: 'Roots do not need an audience.', visibility: 'archive', hint: 'Kept in the north.' },
  { id: 'northern-kindness', script: 'northern', message: 'Never confuse kindness with surrender.', visibility: 'archive', hint: 'Kept in the north.' },
  { id: 'northern-curious', script: 'northern', message: 'Remain curious.', visibility: 'archive', hint: 'Kept in the north.' },
  { id: 'northern-patience', script: 'northern', message: 'Some things deserve patience.', visibility: 'archive', hint: 'Kept in the north.' },
  { id: 'northern-return', script: 'northern', message: '{start} Return to yourself.', visibility: 'archive', hint: 'Kept in the north.' },
];
