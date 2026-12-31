// ─────────────────────────────────────────────────────────────
// THE WORKSHOP — creative projects
// Add a project by adding an object to a list. `links` accepts any
// number of { label, url }. Only verified URLs go here.
// ─────────────────────────────────────────────────────────────
import { hubStats, count } from './stats.mjs';

// How each FX Mic Hub collection is named on this site. The list of collections
// itself comes from the hub (src/data/stats.mjs), so a new collection appears
// here automatically; add a short name below only if the hub's name is too long.
const SHORT = {
  nola: 'Nola Drift FX', witch: 'Witch House', medieval: 'Medieval', lofi: 'Lo-Fi', industrial: 'Industrial',
  'dream-eater': 'Dream Eater', 'house-music': 'House', 'dj-booth': 'DJ Booth', 'hip-hop': 'Hip-Hop', techno: 'Techno',
  dnb: 'Drum & Bass / Jungle', 'lands-between': 'The Lands Between', bloodborne: 'Bloodborne: The Old Blood',
};
const titleCase = (s) => s.replace(/\b([a-z])/g, (m) => m.toUpperCase());
const names = (hubStats ? hubStats.list : []).map((c) => SHORT[c.id] || titleCase(c.name));
const andList = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);

export const fxHub = {
  name: 'EP–2350 FX Mic Hub',
  url: 'https://fx.noladrift.com/',
  intro:
    'An independent, unofficial creative resource for Teenage Engineering EP–2350 FX-MIC users: free custom FX packs, samples, tools and teaching, all made by Nola Drift and shared with the community.',
  features: [
    { title: 'Custom sound collections', text: names.length ? `${andList(names)}.` : 'Collections for many genres, from witch house to jungle.' },
    { title: 'FX packs', text: 'Free, downloadable effect sets that turn the FX-MIC into a different instrument for every genre.' },
    { title: 'Samples', text: 'The Sample Forge and sample packs for building your own sounds.' },
    { title: 'Performance Academy', text: 'Lessons and techniques for performing with the FX-MIC.' },
    { title: 'FX Forge', text: 'ND Custom FX Forge and ND FX Maker: tools for building your own effects.' },
    { title: 'Experimentation', text: 'A vocal character library, effect chains, FX sharing and an installation assistant.' },
    { title: 'Community resources', text: 'Install help, recovery guides and “which one should I get?” advice. Free forever.' },
  ],
  note: 'Unofficial fan project. The EP–2350 is a product of Teenage Engineering; the hub is not made or endorsed by them.',
};

// ─────────────────────────────────────────────────────────────
// CREATIVE TOOLS — standalone audio tools, outside the FX Mic Hub packs.
// They live on the FX Hub (fx.noladrift.com); this is where the main site
// introduces them. Tools, never "instruments". Only verified release links.
// ─────────────────────────────────────────────────────────────
export const toolsIntro =
  'Separate creative audio tools within the wider Nola Drift world: made for the music, then given away. Each has its own page on the FX Hub with every edition and its downloads.';

export const creativeTools = [
  {
    id: 'loopset',
    name: 'Ring Ritual',
    fullName: 'Nola Drift Ring Ritual',
    kind: 'creative audio tool · macOS · Windows · browser',
    version: 'v1.2.1',
    tagline: 'Prepare your own loops for Teenage Engineering’s EP-35 USB drive, with the internet switched off.',
    description:
      'An independent, offline loop preparation tool in three editions: a macOS desktop app, a Windows desktop app and an offline-capable browser edition. Load a track, let it find the tempo and bars, choose how many bars the looper repeats, and save a 48 kHz WAV that carries its own tempo and loop point, ready to copy onto the 16GB USB drive Teenage Engineering sells for the EP-35 K.O.-AMP. Then, in stage 2, the companion USB Configurator writes the drive’s playback settings file (autoplay, shuffle, playmode, volume): one shared set of settings for the whole drive. Written from scratch: it contains no Teenage Engineering code. An unofficial community project, not made or endorsed by Teenage Engineering.',
    image: '/images/loopset',
    imageAlt: 'Ring Ritual: cream keys on a charcoal panel beside a green phosphor screen showing a waveform, its first loop marked in violet',
    imageSize: [1240, 820],
    explore: { label: 'Explore Ring Ritual →', url: 'https://fx.noladrift.com/ring-ritual.html' },
    links: [
      { label: 'Launch the browser edition', url: 'https://fx.noladrift.com/ring-ritual/app/' },
      { label: 'Open the USB Configurator (stage 2)', url: 'https://fx.noladrift.com/ring-ritual/app/usb/' },
      { label: 'All releases on GitHub', url: 'https://github.com/SammiBabe666/nola-drift-ring-ritual/releases' },
      { label: 'The EP-35 USB drive (Teenage Engineering store)', url: 'https://teenage.engineering/store/usb-drive-16gb' },
    ],
  },
];

export const op1Intro =
  'Beyond the FX-MIC: a tarot oracle and two dark synth engines for the original Teenage Engineering OP-1, built from scratch and free to download. They are unofficial community plugins that need a modded OP-1, installed through the Hundekraft OP-1 Workshop, and are not made or endorsed by Teenage Engineering.';

export const op1Projects = [
  {
    id: 'hollow-saint',
    name: 'Hollow Saint',
    fullName: 'Cathedral of the Hollow Saint',
    kind: 'OP-1 synth plugin',
    version: 'v0.7.8',
    tagline: 'A haunted hurdy-gurdy for the original OP-1.',
    description:
      'Bowed melody strings, a drone that can hold a key like real bourdons, a buzzing bridge that kicks in on tempo-locked wheel strokes, and a cathedral that darkens, rings and tolls a distant bell. Pure synthesis, no samples.',
    image: '/images/hollow-saint',
    imageAlt: 'Line drawing of a hurdy-gurdy inside a cathedral outline on a black OP-1 screen',
    imageSize: [996, 508],
    links: [
      { label: 'Download 0.7.8', url: 'https://github.com/SammiBabe666/Project_Hollow_Saint/raw/main/release/hollow_saint-0.7.8.zip' },
      { label: 'View on GitHub', url: 'https://github.com/SammiBabe666/Project_Hollow_Saint' },
    ],
    video: {
      src: '/video/hollow-saint-demo.mp4',
      poster: '/images/works/hollow-saint-poster.jpg',
      size: [1280, 720],
      label: 'Hollow Saint demo: the engine, lo-fi relic, crank and tremor, and the presets',
      caption: 'Demo, about 4 minutes: a host render of the engine and screen code, not recorded on an OP-1.',
    },
  },
  {
    id: 'bloodmoon',
    name: 'Bloodmoon',
    fullName: 'Bloodmoon',
    kind: 'OP-1 synth engine',
    version: 'v1.5.2',
    tagline: 'A dark organ with a haunted bell.',
    description:
      'Every note is an organ with its harmonics, with a bell struck on top that never quite agrees with it. A slow vibrato fades in so held notes drift out of tune like old pipes. A black cathedral under a blood-red moon moves with every knob.',
    image: '/images/bloodmoon',
    imageAlt: 'Grid of OP-1 screens showing a cathedral beneath a red moon in a starry sky',
    imageSize: [720, 812],
    links: [
      { label: 'Download 1.5.2', url: 'https://github.com/SammiBabe666/Project_Bloodmoon/raw/main/download/bloodmoon-1.5.2.zip' },
      { label: 'View on GitHub', url: 'https://github.com/SammiBabe666/Project_Bloodmoon' },
      { label: 'Watch the demo', url: 'https://fx.noladrift.com/works.html#bloodmoon' },
    ],
  },
  {
    id: 'tarot-oracle',
    name: 'Tarot Oracle',
    fullName: 'Tarot Oracle',
    kind: 'OP-1 tool plugin · Hundekraft .knl',
    version: 'test build 1',
    tagline: 'A three-card tarot reading hidden inside the OP-1.',
    description:
      'Past, present and future dealt from the full 78-card Rider-Waite-Smith deck, read in the voice of A. E. Waite’s Pictorial Key to the Tarot (1910). Three depths, a secret for every card in every position, and one sentence that reads the spread as a whole. Fully offline. Made with Claude’s help.',
    image: '/images/tarot-oracle',
    imageAlt: 'The Tarot Oracle on an OP-1 screen: three tarot cards labelled past, present and future',
    imageSize: [960, 540],
    links: [
      { label: 'Visit the Oracle’s site', url: 'https://sammibabe666.github.io/op1-tarot-reader-for-HK/docs/' },
      { label: 'Download .knl', url: 'https://github.com/SammiBabe666/op1-tarot-reader-for-HK/raw/main/build/tarot.knl' },
      { label: 'View on GitHub', url: 'https://github.com/SammiBabe666/op1-tarot-reader-for-HK' },
    ],
    roomLink: true,
  },
];

// ─────────────────────────────────────────────────────────────
// FEATURED VIDEO — one community video, shown in the OP-1 section of the
// Workshop and on the FX Hub's works page (fx.noladrift.com/works.html).
// Keep the title, credits and wording the same in both places.
// The video was made by Flipiris, not by Nola Drift; it features her plugins.
// ─────────────────────────────────────────────────────────────
export const op1FeaturedVideo = {
  id: 'featured-video',
  videoId: 'grZdSbll9Wk',
  start: 38, // seconds: playback begins at 0:38
  title: 'Bloodmoon & Hollow Saint — Featured Performance',
  videoTitle: 'OP-1 Got an Update It Was NEVER Supposed to Get',
  channel: 'Flipiris',
  description:
    'Featuring Bloodmoon and Hollow Saint. A glimpse into the creative community, experimentation and sonic possibilities surrounding the Nola Drift workshop and the OP-1 plugins made here.',
  url: 'https://youtu.be/grZdSbll9Wk?t=38',
};

export const hundekraft = { label: 'Hundekraft OP-1 Workshop', url: 'https://hundekraft.github.io/op1-workshop/' };

// ─────────────────────────────────────────────────────────────
// OTHER WORKS — instrument development beyond the releases
// Each entry's facts come from its own repository (README, AUDIT,
// PROVENANCE, KNOWN_LIMITATIONS). Keep `status` honest: say what has and
// has not been tested on a device, in the repository's own terms.
// `accent` is a text colour; keep it at 4.5:1 or better on --void.
// ─────────────────────────────────────────────────────────────
export const otherWorksIntro = [
  'Beyond the music, there are machines to build, instruments to reimagine, and strange little worlds waiting to be heard.',
  'These are independent experiments in sound, software, instrument design and creative technology. Each project begins with curiosity and becomes something playable, tangible, and a little unfamiliar.',
];

export const otherWorks = [
  {
    id: 'hurdy-gurdy',
    name: 'Hurdy Gurdy',
    subtitle: 'A mechanical string instrument reimagined',
    category: 'Instrument development · OP-XY sound engine',
    accent: '#c9c6d4',
    origin: 'Her own instrument, migrated to the Open-XY SDK 1.3 for the Teenage Engineering OP-XY. The repository holds that migration and its optimisation work.',
    status: 'Tested on a computer. Device confirmation of this build is still pending.',
    description: [
      'A custom hurdy-gurdy-inspired bowed-string synthesizer machine for the Teenage Engineering OP-XY.',
      'It recreates the character of a traditional mechanical string instrument through digital synthesis: a bowed melody string, three drone voices that carry on unbroken from note to note, a buzzing bridge, and a soundbox that grows from small and bright to large and warm.',
      'It explores how an old-world acoustic instrument can become a modern electronic one while keeping its distinctive mechanical character.',
    ],
    highlights: [
      'Digital bowed-string synthesis: a melody string driven by a model of a rosined wheel.',
      'Three continuous drone voices, bourdon, mouche and trompette, tuned in just intonation from the tonic.',
      'Wheel, Rosin, Buzz and Coup controls, with the chien, the buzzing bridge, struck in time.',
      'Unison and Tonic controls, and twelve presets.',
      'A custom instrument drawing: the crank turns, rosin dust falls and the chien jumps with the controls.',
      'SDK migration, a performance audit and regression tests for tuning, presets and voice stealing.',
    ],
    video: {
      src: '/video/hurdy-gurdy-demo.mp4',
      poster: '/images/works/hurdy-gurdy-poster.jpg',
      size: [1280, 720],
      label: 'Hurdy Gurdy demo: a tour of its twelve presets',
      caption: 'All twelve presets, about a minute: a browser render of the machine’s own screen code, not recorded on an OP-XY.',
    },
    credit: 'Distribution permission is recorded in the repository. The two-row control header is adapted from Open-XY’s Macro Osc (MIT).',
    note: 'Not to be confused with Hollow Saint, her hurdy-gurdy for the original OP-1, above.',
    repo: { label: 'Explore the Hurdy Gurdy Project', url: 'https://github.com/SammiBabe666/open-xy-hurdygurdy-fork' },
  },
  {
    id: 'erdtree',
    name: 'Project Erdtree',
    subtitle: 'An orchestra beneath the Erdtree',
    category: 'Original OP-1 synth engine · dark fantasy sound design',
    accent: '#5fdcaa',
    origin: 'An unofficial fan tribute inspired by Elden Ring. Not affiliated with or endorsed by FromSoftware or Bandai Namco.',
    status: 'The Hundekraft Workshop build (v0.5) runs on an OP-1. The lighter Opus 2 build (0.6.1) has not been confirmed on a device yet.',
    description: [
      'An Elden Ring-inspired synthesizer engine for the original Teenage Engineering OP-1.',
      'Project Erdtree turns the OP-1 into a miniature orchestral instrument. Its sound combines spectral choir voices, bowed strings, brass and spatial depth into a single playable engine, and each encoder brings in a different section of the orchestra, so the performer shapes an evolving dark-fantasy soundscape.',
      'It comes in separate builds for Opus 2 and the Hundekraft Workshop, each with its own plugin and presets.',
    ],
    highlights: [
      'Original synth engine: a small orchestra, one section on each encoder.',
      'Spectral choir: harmonics one to six of a slightly sharp tone, with a slow breath and a shimmer.',
      'Layered strings, two detuned violins and celli an octave down, with a brass horn on top.',
      'An animated screen: leaves fall, the crown sways, stars multiply and light breaks through.',
      'Separate firmware builds for Opus 2 and the Hundekraft Workshop, matched sample by sample on a computer.',
      'Preset collections and installation guides for each platform.',
    ],
    video: {
      src: '/video/erdtree-preset-tour.mp4',
      poster: '/images/works/erdtree-tour-poster.jpg',
      size: [1280, 720],
      label: 'Project Erdtree preset tour: all eight Hundekraft Workshop presets',
      caption: 'Preset tour of the Hundekraft Workshop build, about 45 seconds: rendered from the plugin code on a computer, not recorded on an OP-1.',
    },
    credit: 'GPL-3.0-or-later. The brass voice comes from Brassophone by nick (nvmsocool).',
    repo: { label: 'Explore Project Erdtree', url: 'https://github.com/SammiBabe666/Project_Erdtree' },
    demo: { label: 'Demo video · 22 s MP4 (Opus build)', url: 'https://github.com/SammiBabe666/Project_Erdtree/blob/main/platforms/opus/assets/erdtree_opus_demo.mp4' },
  },
  {
    id: 'daath',
    name: 'Daath',
    subtitle: 'A witch house bass engine',
    category: 'Original OP-XY synth engine · witch house',
    accent: '#b3a6c9',
    origin: 'Original work, built on the Open-XY SDK. MIT licence.',
    status: 'Release 1.0 was measured on an OP-XY at 3.461% of the audio block per voice, within the SDK’s recommended 3.5%. Later additions are waiting for their own hardware readout.',
    description: [
      'An original witch house bass synthesizer engine for the Teenage Engineering OP-XY, built with the Open-XY SDK.',
      'Daath explores the darker side of synthesis: layered detuned oscillators over a sub-bass foundation, asymmetric distortion, a filter that tracks the note, sample degradation and tape-like pitch movement.',
      'Its screen is a monochrome digital grimoire that every knob rewrites, so the aesthetic of witch house becomes both a playable sound engine and a visual instrument.',
    ],
    highlights: [
      'Five-oscillator bass: five drifting saws, detuned or stacked into fifths and octaves.',
      'A sine sub-bass an octave below.',
      'Asymmetric drive and a pitch-tracking lowpass with its own LFO.',
      'Sample-and-hold degradation and tape-style pitch warping.',
      'Seven presets, from Sigil to Seance.',
      'An animated grimoire interface, hardware-measured CPU and host regression tests.',
    ],
    image: '/images/works/daath-grimoire',
    imageSize: [960, 440],
    imageAlt: 'Daath’s screen: an open grey grimoire with a half moon and rows of runes on the left page, a nine-pointed sigil on the right, a candle on each side and the control header above',
    imageCaption: 'The grimoire, from the project’s own media.',
    credit: 'MIT licence.',
    repo: { label: 'Explore Daath', url: 'https://github.com/SammiBabe666/Daath-OP-XY-WitchHouse-engine' },
    demo: { label: 'Sound and screen tour · MP4', url: 'https://github.com/SammiBabe666/Daath-OP-XY-WitchHouse-engine/blob/main/media/daath-tour.mp4' },
  },
  {
    id: 'bronze-choir',
    name: 'The Bronze Choir',
    subtitle: 'Four bells, one living instrument',
    category: 'Original Opus 2 synth engine · instrument design',
    accent: '#cf9f66',
    origin: 'Original work, designed exclusively for Opus 2 on the original OP-1. Opus is by LizardMan; The Bronze Choir is an independent plugin.',
    status: 'Builds into a valid Opus plugin and passed ten stress tests on a computer. Not yet verified on OP-1 hardware: its CPU figure is a simulator estimate.',
    description: [
      'An original synthesizer engine designed exclusively for Opus 2 on the original Teenage Engineering OP-1.',
      'The Bronze Choir makes four distinct bronze bell voices through real-time modal synthesis rather than recordings. Each bell has its own register, harmonic character, decay and metallic ring, and sympathetic resonance lets the bells answer one another as one acoustic-inspired system.',
      'On screen, four illustrated bronze bells swing whenever their register is played: an exploration of physical modelling, custom synthesis architecture and expressive interface design.',
    ],
    highlights: [
      'Four bells, one per register: cathedral, church, ceremonial and chime.',
      'Real-time inharmonic modal synthesis, with no prerecorded samples.',
      'Size, Strike, Metal and Decay, with Sympathy and Detune on the shift layer.',
      'Eight presets, from Funeral Procession to Hollow Vespers.',
      'Custom T1 and T2 pages: the swinging bells, and the struck bell’s modes, live.',
      'Original DSP architecture, with documentation, stress tests and a CPU analysis.',
    ],
    image: '/images/works/bronze-choir-bells',
    imageSize: [960, 480],
    imageAlt: 'The Bronze Choir’s T1 page: four white line-art bells of falling size hanging from a blue frame and swinging, the preset name above and meters for Size, Strike, Metal and Decay below',
    imageCaption: 'Drawn from the engine’s own page code on a computer, not captured from an OP-1 screen.',
    credit: 'GPL-3.0.',
    repo: { label: 'Explore The Bronze Choir', url: 'https://github.com/SammiBabe666/The-Bronze-Choir' },
    demo: { label: 'Demo and tour · about 3 min, MP4', url: 'https://github.com/SammiBabe666/The-Bronze-Choir/blob/main/media/the_bronze_choir_demo.mp4' },
  },
  {
    id: 'gravedrift',
    name: 'GRAVEDRIFT',
    subtitle: 'A haunted dungeon synth with sixty-four patterns and a sequencer that answers back',
    category: 'Custom firmware · M-VAVE FM-1',
    accent: '#b3a6c9',
    origin: 'Made from GHOULBOX, the free FM-1 firmware by Jason Persinger, which is built on Felucca by Leo Kuroshita of Hügelton Instruments. Most of its engines and sounds are their work. Nola Drift added her voice, the horns, the accordion, bone flute and wine glasses, Bloom, Answer, Mutate, Seance, Haunt, the song of patterns, the rose window, the pattern banks and the in-scale keys. Until 27 December 2026 it was called GHOULBOX: Nola Drift edition. Unofficial, and not affiliated with or endorsed by them, M-VAVE or Roland.',
    status: 'Version 4.5 is installed and working on Nola Drift’s own FM-1, and it passes its tests on a computer. One unit so far, so save a backup before you install it.',
    description: [
      'Free firmware that turns the FM-1 into four tracks of ghost choirs, old horns, organs and hurdy-gurdy, in a cathedral that blooms. Ninety-one sounds, and one of them is Nola Drift herself.',
      'It answers the phrases you play, it lets deleted notes come back as ghosts, and it remembers where you were when you switched it off.',
    ],
    highlights: [
      'Nola Drift’s own voice as an instrument: Ahh, Ohh, Mmm and Breath, and their deeper ghosts.',
      'Old Horn, Hunting Horn and Battle Horn, made from recordings of real players.',
      'Three instruments of its own: LUNG, an old accordion; BONE, a bone flute that cracks; GLASS, a wet finger on wine glasses.',
      'Bloom: one knob turns the reverb into a huge room that rises behind every note.',
      'Answer: play a short phrase and it plays you variations. Keep the one you love.',
      'Even levels: every sound starts equally loud with the mixer at 0, so the mixer is only for your own balance.',
      'Song: put your patterns in order, up to thirty-two places, and it plays them as one piece.',
      'Mutate: new versions of the rhythm you wrote, with your own always kept safe.',
      'Seance: it remembers what you play when you are not recording. Hear it again, and keep it as a pattern.',
      'Haunt: notes you delete come back now and then, faint and a little late.',
      'A rose window on the screen, its sixteen panes lit by the sixteen steps of your sequence.',
      'Hand: one knob makes a sequence sound played by a person, and any note can be a soft one.',
      'It can send its tempo over USB, so a recorder or a computer follows along.',
      'The Scriptorium: hum a melody in your browser, and send it to the FM-1 as a pattern.',
      'Sixty-four patterns in four banks, switched while the music plays: Roland P-6 inspired navigation, on a synth. MIDI program changes 0 to 63 pick them. An empty one opens blank, and it asks before unsaved notes go.',
      'In-scale keys: pick a scale and the white keys never play a wrong note.',
      'Eight colours from this website, from violet to parchment.',
      'No drums: a drum track from an older version goes silent and keeps its steps.',
      'The patterns use the space of the three user sample slots, so you can’t load samples of your own.',
    ],
    image: '/images/works/gravedrift-4-3-window',
    imageSize: [960, 480],
    imageAlt: 'Two FM-1 screens. Left: a crimson moth in front of a round window of rose and violet glass, over the word GRAVEDRIFT in lavender blackletter, with the worn Nola Drift logo and the words Made from GHOULBOX below. Right: Home, the same round window with sixteen panes behind a sound wave, one pane lit',
    imageCaption: 'The startup screen and Home, drawn by the firmware’s own code on a computer, not captured from an FM-1.',
    credit: 'GPL-3.0. GHOULBOX by Jason Persinger, on Felucca by Leo Kuroshita / Hügelton Instruments. Horns from Versilian Studios recordings (CC0). Please support the originals: ghoulbox.messy.quest.',
    repo: { label: 'Explore GRAVEDRIFT', url: 'https://github.com/SammiBabe666/gravedrift' },
    demo: { label: 'The original GHOULBOX, by Jason Persinger', url: 'https://ghoulbox.messy.quest/' },
    more: [
      { label: 'Hum a pattern in The Scriptorium', url: '/scriptorium/' },
      { label: 'Play it in your browser', url: 'https://sammibabe666.github.io/gravedrift/webapp/emu/' },
      { label: 'Install it on an FM-1', url: 'https://sammibabe666.github.io/gravedrift/webapp/installer/' },
      { label: 'On The Firmware Hub', url: 'https://thefirmwarehub.com/firmware/gravedrift/' },
    ],
  },
  {
    id: 'esoteric-beats',
    name: 'Esoteric Beats',
    subtitle: 'A gothic drum and bass machine with seven rites to raise a beat',
    category: 'Custom firmware · M-VAVE FM-1',
    accent: '#e4424a',
    origin: 'Made from Nola Drift’s GRAVEDRIFT, which comes from GHOULBOX by Jason Persinger, built on Felucca by Leo Kuroshita of Hügelton Instruments. Nola Drift added the kits, the basses, the Rites, Pump and the look of the crypt. Unofficial, and not affiliated with or endorsed by them or M-VAVE.',
    status: 'Version 1.0 is installed and working on Nola Drift’s own FM-1, and it passes its tests on a computer. One unit so far. Save a backup before you install it: it can write over the patterns you already have.',
    description: [
      'GRAVEDRIFT is the cathedral. Esoteric Beats is the crypt underneath it: free firmware that turns the FM-1 into a drum and bass machine, with a different hit on every key.',
      'When you don’t know where to start, open one of its seven coffins. Each holds a rite that raises a beat, or changes the one you have.',
    ],
    highlights: [
      'Six kits with twenty-seven hits each: Iron Chapel, The Grave, Midnight Jazz, Casket Rock, The Siege and Cathedral. Every key keeps its job when you change kits.',
      'Ten basses. Eight are made from recordings of real instruments, and two are synths.',
      'The Rites: Summon, Omen, Gravedigger, Familiar, Last Rites, Bury and Mutate.',
      'Pump: the kick pushes the bass down, and it swells back.',
      'Wobble: the bass moves in time with the song.',
      'Sixty-four patterns in four banks, and songs made of them.',
      'Seance, from GRAVEDRIFT: it remembers what you play when you are not recording.',
      'A crypt on the screen, in bone and blood, with more colours in the menu.',
      'The patterns use the space of the three user sample slots, so you can’t load samples of your own.',
    ],
    image: '/images/works/esoteric-beats',
    imageSize: [960, 480],
    imageAlt: 'Two FM-1 screens in bone and blood red. Left: a red moth inside a crown of thorns, over the words Esoteric Beats, Nola Drift, a GRAVEDRIFT machine. Right: the Rites, seven coffins in a row with the first one lit red, and the words Summon, a new beat rises',
    imageCaption: 'The startup screen and the Rites, drawn by the firmware’s own code on a computer, not captured from an FM-1.',
    credit: 'GPL-3.0. From GRAVEDRIFT, made from GHOULBOX by Jason Persinger, on Felucca by Leo Kuroshita / Hügelton Instruments. Drums and basses from Versilian Studios recordings (CC0). Please support the originals: ghoulbox.messy.quest.',
    repo: { label: 'Explore Esoteric Beats', url: 'https://github.com/SammiBabe666/esotericbeats-a-gravedrift-machine' },
    demo: { label: 'The original GHOULBOX, by Jason Persinger', url: 'https://ghoulbox.messy.quest/' },
    more: [
      { label: 'Play it in your browser', url: 'https://sammibabe666.github.io/esotericbeats-a-gravedrift-machine/webapp/emu/' },
      { label: 'Install it on an FM-1', url: 'https://sammibabe666.github.io/esotericbeats-a-gravedrift-machine/webapp/installer/' },
    ],
  },
];
