// ─────────────────────────────────────────────────────────────
// THE ALTAR — instrument collection
// `photo`: { src, w, h, alt } — src without extension; expects .webp + .jpg in public/images/altar/.
//          While null, the card shows an atmospheric placeholder.
// `inHerWords`: a line from the artist about this machine. Null until provided.
// The `role`, `why` and `sound` text is a first draft for the artist to approve.
// ─────────────────────────────────────────────────────────────

export const altarIntro = {
  photo: { src: '/images/altar/altar-desk', w: 1800, h: 475, alt: 'The altar at night: OP-1, K.O. Sidekick mixer, EP-1320 Medieval and OP-XY side by side, screens and pads glowing' },
  motto: 'Small machines. Big feelings.',
  text: [
    'No wall of rack gear, no glowing studio monitor at the centre of everything. The Nola Drift sound comes from instruments that fit in a bag, run on batteries, and ask to be touched.',
    'Small machines come with limits: a handful of tracks, a little memory, a single screen. Those limits are the point. They force decisions, invite accidents, and keep the music close to the hands instead of buried in a mouse and a timeline.',
    'You don’t need to know anything about synthesizers to read this page. Think of it as a shelf of familiars: each one with its own temperament, each one bringing something different into the ritual.',
  ],
};

export const instruments = [
  {
    id: 'p6',
    name: 'Roland P-6',
    maker: 'Roland · AIRA Compact',
    kind: 'Granular sampler',
    photo: { src: '/images/altar/p6', w: 827, h: 620, alt: 'The Roland P-6 sampler on an orange stand, its six white pads and gold knobs on a wooden desk' },
    role: 'Capturing and twisting sound: a pocket sampler for chopping, stretching and replaying fragments.',
    why: 'Its granular engine can take any sound — a voice, a breath, a bell — and smear it into slow clouds and shimmering textures.',
    sound: 'Grains of memory. Ordinary recordings turned into something half-remembered.',
    inHerWords: null,
  },
  {
    id: 'op-xy',
    name: 'Teenage Engineering OP-XY',
    maker: 'Teenage Engineering',
    kind: 'Synthesizer & sequencer',
    photo: { src: '/images/altar/op-xy', w: 1000, h: 750, alt: 'The black Teenage Engineering OP-XY on an orange stand, lit by a warm lamp' },
    role: 'Composing and arranging: a whole small studio of synth engines, drums and sequencing in one slab.',
    why: 'Deep sequencing in a compact body means whole pieces can grow away from the computer.',
    sound: 'The pulse underneath: patterns, drones and the ritual rhythms that hold a track together.',
    inHerWords: null,
    extra: 'Also a playground for custom Open-XY firmware experiments.',
  },
  {
    id: 'op-1',
    name: 'Teenage Engineering OP-1',
    maker: 'Teenage Engineering · the original, not OP-1 Field',
    kind: 'Portable synthesizer, sampler & tape',
    photo: { src: '/images/altar/op-1', w: 720, h: 540, alt: 'The original OP-1 on a desk, its screen glowing with a red and blue plugin graphic' },
    role: 'Sketching and building: synths, sampling and a four-track tape machine in one tiny instrument.',
    why: 'A cult instrument with a playful screen and tape workflow. On a modded unit it also runs community plugins, including Nola Drift’s own: Hollow Saint, Bloodmoon and the Tarot Oracle.',
    sound: 'Tape warmth, strange engines and happy accidents.',
    inHerWords: null,
    link: { path: '/workshop/#op-1', label: 'See the OP-1 creations' },
  },
  {
    id: 'ep-2350',
    name: 'Teenage Engineering EP-2350 FX Mic',
    maker: 'Teenage Engineering',
    kind: 'Microphone & effects instrument',
    photo: { src: '/images/altar/ep-2350', w: 1000, h: 750, alt: 'Nola Drift holding a Teenage Engineering EP-2350 FX Mic.' },
    role: 'Vocal manipulation and experimentation: haunted vocal characters, atmospheric effects, and live experiments with whatever sound is nearby.',
    why: 'It’s more than a microphone. It’s another instrument for building haunted environments, manipulating sound and creating characters, away from a conventional recording workflow.',
    sound: 'The little voice of controlled chaos: witch house and dark ambient textures, distortion and strange transformations.',
    inHerWords: 'Experimentation doesn’t always need to begin with a song. Sometimes it begins with a voice, a strange sound, or an idea that doesn’t have a name yet.',
    extra: 'The inspiration behind the unofficial FX Mic Hub: a growing collection of custom effects, sound packs, creative experiments, and tools for the Teenage Engineering EP-2350.',
    link: { url: 'https://fx.noladrift.com/', label: 'Explore the FX Mic Hub' },
  },
  {
    id: 'ep-1320',
    name: 'Teenage Engineering EP-1320',
    maker: 'Teenage Engineering · medieval',
    kind: 'Sampler & drum machine',
    photo: { src: '/images/altar/ep-1320', w: 1000, h: 553, alt: 'The EP-1320 Medieval sampler with illuminated-manuscript A B C D pads, between lit candles before a ruined cathedral' },
    role: 'Beats and sampled sound: a sampler with a medieval soul.',
    why: 'Its sound library leans into old instruments and ancient textures: a natural fit for cathedral atmospheres.',
    sound: 'Ritual percussion, old-world tones, the medieval undercurrent.',
    inHerWords: null,
  },
  {
    id: 'ko-sidekick',
    name: 'K.O. Sidekick',
    maker: '2-channel stereo mixer · docked beside the EP-1320',
    kind: 'Stereo mixer',
    photo: { src: '/images/altar/ko-sidekick', w: 1000, h: 750, alt: 'The K.O. Sidekick two-channel stereo mixer, with orange gain knobs and white, grey and black EQ knobs, docked beside the EP-1320 Medieval' },
    role: 'Mixing: two stereo channels, each with gain, three-band EQ, cue and a fader, sitting right beside the sampler.',
    why: 'Real knobs and faders mean the machines get balanced and shaped by ear, live, without a computer in between.',
    sound: 'Where the machines meet: two voices blended, carved and sent out as one.',
    inHerWords: null,
  },
  {
    id: 'hichord',
    name: 'HiChord',
    maker: 'HiChord',
    kind: 'Pocket chord instrument',
    photo: { src: '/images/altar/hichord-upright', w: 880, h: 660, alt: 'The HiChord, a small dark chord instrument with cream keys and yellow and red buttons, beside an OP-1 on a dark blanket' },
    role: 'Harmony: whole chords at the press of a key.',
    why: 'It makes harmony immediate and tactile, which makes it easy to follow a feeling rather than a theory book.',
    sound: 'The tender chords that make haunted music feel like comfort.',
    inHerWords: null,
  },
  {
    id: 'wind',
    name: 'Wind instruments',
    maker: 'Whistles, flutes & an ocarina · several 3D-printed',
    kind: 'Acoustic',
    photo: { src: '/images/altar/wind', w: 1000, h: 750, alt: 'Wind instruments laid out on a blue blanket: a double ocarina, a dark whistle, a cream flute and three folded whistles, several of them 3D-printed' },
    role: 'Breath, melody and air in the room.',
    why: 'Breath is the most human sound there is. It keeps the electronics from ever feeling cold.',
    sound: 'Breath as texture: the living voice inside the static.',
    inHerWords: null,
  },
  {
    id: 'zoom-r4',
    name: 'Zoom R4',
    maker: 'Zoom · MultiTrak',
    kind: '32-bit float multitrack recorder',
    photo: { src: '/images/altar/zoom-r4', w: 1000, h: 750, alt: 'The Zoom R4 MultiTrak recorder with blue faders, resting in front of the Roland P-6' },
    role: 'Recording and capture: the machine everything else plays into.',
    why: '32-bit float recording means quiet whispers and loud moments can be captured without worrying about levels.',
    sound: 'The room, the voice and the field: the space where it all comes together.',
    inHerWords: null,
  },
];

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
