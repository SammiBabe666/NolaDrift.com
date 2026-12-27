// ─────────────────────────────────────────────────────────────
// SITE-WIDE SETTINGS, LINKS AND NAVIGATION
// Edit here once; every page picks it up.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: 'Nola Drift',
  epithet: 'The Static Oracle',
  tagline: 'Haunted comfort music.',
  supporting: 'Music for the parts of ourselves still learning how to become.',
  location: 'Cincinnati, Ohio',
  domain: 'https://noladrift.com',
  description:
    'Nola Drift — haunted comfort music from Cincinnati, Ohio. Witch house, dark ambient and experimental electronic music made on Teenage Engineering instruments and other small machines, and home of The Low Way.',
  ogImage: '/images/og-nola-drift.jpg',
};

// The FX Mic Hub (separate site, separate repository).
export const hub = {
  name: 'EP–2350 FX Mic Hub',
  // Served by GitHub Pages on its own subdomain (CNAME record fx → sammibabe666.github.io
  // in Squarespace DNS, and a CNAME file in the hub repo). The old github.io address
  // forwards here automatically.
  url: 'https://fx.noladrift.com/',
  shortUrl: 'https://fx.noladrift.com',
  line: 'A playground for sound design, custom effects, samples, performance, and experimentation.',
};

// Verified profiles. Add new ones here and they appear in the footer,
// the Archive and the press kit. `listen: true` puts them on listening rows.
export const links = [
  { id: 'bandcamp', label: 'Bandcamp', url: 'https://noladrift.bandcamp.com', listen: true },
  { id: 'spotify', label: 'Spotify', url: 'https://open.spotify.com/artist/1OmsUUMHrv2NndlFZ2M6OK', listen: true },
  { id: 'apple', label: 'Apple Music', url: 'https://music.apple.com/us/artist/nola-drift/6781670661', listen: true },
  { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@noladrift666', listen: true },
  { id: 'github', label: 'GitHub', url: 'https://github.com/SammiBabe666' },
  { id: 'coffee', label: 'Buy Me a Coffee', url: 'https://buymeacoffee.com/SammiBabe666' },
];
// Her PayPal button (made in her PayPal account; both values are public by design). To change it,
// make a new button at PayPal and put its ids here.
export const paypal = { button: '646ZAWXJUWMAG', client: 'BAAJPhItroehFGSiwIZJryddRn8QpDhbJkC-fCoFq5bcHtLgu7FZzjb3BQbvdvUSdYMIrdRgyRx-cqoNPg' };
export const link = (id) => links.find((l) => l.id === id);

// The Daily Drift (its own site; the old /daily/, /omen/ and /experiment/ pages forward there).
export const dailyDrift = { url: 'https://daily.noladrift.com/' };

// Main navigation (order = menu order). `path` is relative to the site root.
// A group ({ label, id, items }) opens as a small panel: a button, not a hover,
// so it works by touch, keyboard and screen reader, and without JavaScript.
export const nav = [
  { path: '/drift/', label: 'The Drift' },
  { path: '/artist/', label: 'The Artist' },
  { path: '/sound/', label: 'The Sound' },
  { path: '/discography/', label: 'Discography' },
  { path: '/demos/', label: 'Demos' },
  { path: '/journal/', label: 'The Journal' },
  {
    id: 'explore',
    label: 'Explore the Drift',
    items: [
      { path: '/field-guide/', label: 'The Field Guide', note: 'the reference manual' },
      { path: '/observatory/', label: 'The Observatory', note: 'the living map' },
      { path: '/the-low-way/', label: 'The Low Way', note: 'the philosophy' },
      { path: '/altar/', label: 'The Altar', note: 'the instruments' },
      { path: '/workshop/', label: 'The Workshop', note: 'what she builds' },
      { path: '/tarot/', label: 'The Tarot Room', note: 'draw three cards' },
      { path: '/shrine/', label: 'The Shrine of the Old Ones', note: 'prayers and offerings' },
      { path: '/daily/', label: 'Daily Drift', href: dailyDrift.url, note: 'an omen a day' },
      { path: '/drift/#gallery', label: 'The Gallery', note: 'moments and curiosities' },
      { path: '/archive/', label: 'The Archive', note: 'everything left behind' },
      { path: '/decoder/', label: 'The Drift Decoder', note: 'the written language' },
    ],
  },
  { path: '/contact/', label: 'Contact' },
];
// Every destination in the menu, groups opened out (breadcrumbs, checks).
export const navLinks = nav.flatMap((n) => n.items || [n]);

// Contact. Leave `email` as null until the artist confirms one;
// the Contact page and press kit then show a clearly marked placeholder.
export const contact = {
  email: 'noladrift666@gmail.com',
  categories: [
    { id: 'bookings', label: 'Music bookings', text: 'Live sets, ritual-ambient performances, events and appearances.' },
    { id: 'collab', label: 'Collaborations', text: 'Remixes, features, sound design, shared projects between strange and kindred artists.' },
    { id: 'press', label: 'Press', text: 'Interviews, features, reviews and premieres. The press kit below has bios, photos and links.' },
    { id: 'projects', label: 'Creative projects', text: 'FX packs, OP-1 plugins, the Tarot Oracle, tools, workshops and community work.' },
    { id: 'general', label: 'General inquiries', text: 'Anything else. Kind words are always welcome too.' },
  ],
};
