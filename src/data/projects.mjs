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
  url: 'https://sammibabe666.github.io/unofficial-TE-FX-mic-hub/',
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
      { label: 'Watch the demo', url: 'https://sammibabe666.github.io/unofficial-TE-FX-mic-hub/works.html#hollow-saint' },
    ],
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
      { label: 'Watch the demo', url: 'https://sammibabe666.github.io/unofficial-TE-FX-mic-hub/works.html#bloodmoon' },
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

export const hundekraft = { label: 'Hundekraft OP-1 Workshop', url: 'https://hundekraft.github.io/op1-workshop/' };
