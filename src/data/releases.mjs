// ─────────────────────────────────────────────────────────────
// DISCOGRAPHY
// To add a release: copy the object below, change the values, and
// add it to the TOP of the list (newest first). A page is created
// automatically at /discography/<slug>/.
//
//   bandcampId  → the number from Bandcamp's Share/Embed → "album=NUMBER"
//   cover       → '/images/name' with name.webp + name.jpg in public/images/ (700×700)
//   audio       → an MP3 in public/audio/ — tracks with audio get the site player
//   description → set `placeholder: true` while waiting for the artist
// ─────────────────────────────────────────────────────────────

export const releases = [
  {
    slug: 'two-mirrors-facing',
    title: 'Two Mirrors Facing',
    type: 'Album',
    date: '2026-10-05',
    featured: true,
    cover: '/images/two-mirrors-facing',
    coverAlt: 'Two Mirrors Facing cover: a dark-haired figure in a forest between two ornate silver mirrors, each reflecting a pale face in black tears and gothic makeup, titled in white blackletter',
    bandcampId: '650682149',
    tags: ['witch house', 'dark ambient', 'experimental electronic'],
    summary: 'Six tracks of haunted comfort: reflections, cathedrals, fields and the quiet that follows.',
    // The artist statement. Waiting on the artist's own story; nothing invented.
    statement: null,
    links: {
      bandcamp: 'https://noladrift.bandcamp.com/album/two-mirrors-facing',
      hyperfollow: 'https://distrokid.com/hyperfollow/noladrift/two-mirrors-facing/',
      spotify: 'https://open.spotify.com/artist/1OmsUUMHrv2NndlFZ2M6OK',
      apple: 'https://music.apple.com/us/artist/nola-drift/6781670661',
    },
    // `note` = the story behind each track, in the artist's words. Null until provided.
    tracks: [
      { n: 1, title: 'Two Mirrors Facing', audio: '/audio/two-mirrors-facing.mp3', time: '4:12', note: null },
      { n: 2, title: 'Cathedral Sleepwalker', audio: '/audio/cathedral-sleepwalker.mp3', time: '3:04', note: null },
      { n: 3, title: 'Echoes from the Field', audio: '/audio/echoes-from-the-field.mp3', time: '3:44', note: null },
      { n: 4, title: 'Holding Without Fixing', audio: '/audio/holding-without-fixing.mp3', time: '5:38', note: null },
      { n: 5, title: 'The Mirror Goes Dark', audio: '/audio/the-mirror-goes-dark.mp3', time: '4:51', note: null },
      { n: 6, title: 'A Mirror Without a Face', audio: '/audio/a-mirror-without-a-face.mp3', time: '3:40', note: null },
    ],
    related: ['breath-you-forgot-to-take'],
  },
  {
    slug: 'breath-you-forgot-to-take',
    title: 'Breath You Forgot to Take',
    type: 'Single',
    date: '2026', // exact release date: artist to confirm (YYYY-MM-DD)
    cover: '/images/breath-you-forgot-to-take',
    coverAlt: 'Breath You Forgot to Take cover: the words Nola Drift in black distressed typewriter letters on white',
    bandcampId: null,
    tags: ['witch house'],
    summary: 'A single. Stay a little longer: the hum is getting warmer.',
    statement: null,
    links: {
      hyperfollow: 'https://distrokid.com/hyperfollow/noladrift/breath-you-forgot-to-take/',
      spotify: 'https://open.spotify.com/artist/1OmsUUMHrv2NndlFZ2M6OK',
      apple: 'https://music.apple.com/us/artist/nola-drift/6781670661',
    },
    tracks: [
      { n: 1, title: 'Breath You Forgot to Take', audio: '/audio/breath-you-forgot-to-take.mp3', time: '2:52', note: null },
    ],
    related: ['two-mirrors-facing'],
  },
];

export const linkLabels = {
  bandcamp: 'Bandcamp',
  hyperfollow: 'All platforms',
  spotify: 'Spotify',
  apple: 'Apple Music',
  youtube: 'YouTube',
  tidal: 'Tidal',
  amazon: 'Amazon Music',
  deezer: 'Deezer',
  soundcloud: 'SoundCloud',
};
