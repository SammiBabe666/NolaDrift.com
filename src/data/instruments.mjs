// ─────────────────────────────────────────────────────────────
// THE ALTAR — the introduction, and the tools of the trade.
// The instruments themselves are in src/data/altar.json, managed from the Gear & Altar Manager in the
// private music admin (see src/data/altar.mjs).
// ─────────────────────────────────────────────────────────────

export const altarIntro = {
  photo: { src: '/images/altar/altar-desk', w: 1800, h: 475, alt: 'The altar at night: OP-1, K.O. Sidekick mixer, EP-1320 Medieval and OP-XY side by side, screens and pads glowing' },
  // The big picture at the top of /altar/. (`photo` above is the wide one on the front page.)
  banner: { src: '/images/altar/altar-rig', w: 1800, h: 1036, alt: 'The whole rig on a dark violet desk: OP-XY and OP-1, two K.O. Sidekick mixers, EP-1320 Medieval, Roland P-6, and the M-VAVE FM-1 on a gothic-arched stand, between two grey speakers' },
  motto: 'Small machines. Big feelings.',
  text: [
    'No wall of rack gear, no glowing studio monitor at the centre of everything. The Nola Drift sound comes from instruments that fit in a bag, run on batteries, and ask to be touched.',
    'Small machines come with limits: a handful of tracks, a little memory, a single screen. Those limits are the point. They force decisions, invite accidents, and keep the music close to the hands instead of buried in a mouse and a timeline.',
    'You don’t need to know anything about synthesizers to read this page. Think of it as a shelf of familiars: each one with its own temperament, each one bringing something different into the ritual.',
  ],
};

// ─────────────────────────────────────────────────────────────
// TOOLS OF THE TRADE — the devices and apps around the instruments (/altar/#tools)
// Each app: name, maker, what it does, and its App Store link (the number is Apple's id for the app).
// `icon`: a square picture, 144 × 144, saved as public/images/altar/apps/<icon>.webp. Leave it out and the card shows no icon.
// To add an app, copy a line into the right group. To add a device, copy a line in `devices`.
// ─────────────────────────────────────────────────────────────
const store = (id) => `https://apps.apple.com/app/id${id}`;

export const tools = {
  title: 'Tools of the trade',
  text: [
    'The instruments make the sound. These are the tools of the trade around them: the everyday devices and apps used to make everything else in the Drift, from recordings and videos to artwork and words.',
    'None of it is a secret, and none of it is a requirement. It’s simply what’s in the bag.',
  ],
  devices: [
    { name: 'iPhone 16 Pro', kind: 'Phone' },
    { name: 'iPad mini', kind: 'Tablet · A17 Pro' },
    { name: 'MacBook Air', kind: 'Laptop · M1, 2020' },
  ],
  groups: [
    {
      name: 'Sound',
      apps: [
        { name: 'Reel', icon: 'reel', maker: '24bit Studio', what: 'A four-track recorder that behaves like a tape machine, with a big reel to spin by hand.', url: store('6760545075') },
        { name: 'Koala Sampler', icon: 'koala-sampler', maker: 'elf audio', what: 'A pocket sampler: record any sound, play it on pads, build a beat from it.', url: store('1449584007') },
        { name: 'PunchKit', icon: 'punchkit', maker: 'Kristaps Dreija', what: 'A companion for the EP-1320: build kits, record it, add effects and keep backups.', url: store('6785249847') },
        { name: 'Best Friend', icon: 'best-friend', maker: 'Brian Holt', what: 'A second screen for the EP-1320: see its pads, edit samples and load new ones.', url: store('6782250723') },
        { name: 'Voice Memos', icon: 'voice-memos', maker: 'Apple', what: 'The fastest way to catch a sound or a melody before it disappears.', url: store('1069512134') },
      ],
    },
    {
      name: 'Video',
      apps: [
        { name: 'VLLO', icon: 'vllo', maker: 'Vimosoft', what: 'A video editor for cutting clips and adding music, text and effects.', url: store('952050883') },
        { name: 'GoPro Quik', icon: 'gopro-quik', maker: 'GoPro', what: 'Brings in footage and turns it into edits that move with the music.', url: store('561350520') },
      ],
    },
    {
      name: 'Art',
      apps: [
        { name: 'Procreate', icon: 'procreate', maker: 'Savage Interactive', what: 'A whole art studio on the iPad, for sketching, painting and drawing.', url: store('425073498') },
      ],
    },
    {
      name: 'Words & keeping track',
      apps: [
        { name: 'Journal', icon: 'journal', maker: 'Apple', what: 'A private place for daily thoughts, photos and moments.', url: store('6447391597') },
        { name: 'Notes', icon: 'notes', maker: 'Apple', what: 'Quick thoughts, lists and sketches, all in one place.', url: store('1110145109') },
        { name: 'Pages', icon: 'pages', maker: 'Apple', what: 'For longer writing and laid-out documents.', url: store('361309726') },
        { name: 'Reminders', icon: 'reminders', maker: 'Apple', what: 'To-do lists, so nothing gets lost in the fog.', url: store('1108187841') },
        { name: 'Files', icon: 'files', maker: 'Apple', what: 'Where recordings, artwork and documents are kept and moved around.', url: store('1232058109') },
      ],
    },
  ],
};
