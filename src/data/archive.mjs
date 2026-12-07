// ─────────────────────────────────────────────────────────────
// THE ARCHIVE — videos, experiments, writing and more
// Featured video: paste the ID from a YouTube link
//   https://www.youtube.com/watch?v=THIS_PART  →  videoId: 'THIS_PART'
// ─────────────────────────────────────────────────────────────
import { hubStats, numberWord } from './stats.mjs';

export const featuredVideo = {
  videoId: null, // e.g. 'dQw4w9WgXcQ'
  title: 'Featured video',
  caption: null,
};

// Each shelf lists entries: { title, date?, text?, url? }.
// Empty shelves show a gentle "still gathering" note.
export const shelves = [
  {
    id: 'experiments',
    title: 'Music experiments',
    label: 'sketches · field recordings · happy accidents',
    entries: [],
  },
  {
    id: 'writing',
    title: 'Creative writing',
    label: 'words · rituals · notes from the drift',
    entries: [
      { title: 'The Low Way', text: 'A living philosophy: darkness, beauty, grace, becoming.', path: '/the-low-way/' },
    ],
  },
  {
    id: 'development',
    title: 'Development projects',
    label: 'code · instruments · tools',
    entries: [
      { title: 'EP–2350 FX Mic Hub', text: 'Free FX packs, tools and the Performance Academy.', url: 'https://sammibabe666.github.io/unofficial-TE-FX-mic-hub/' },
      { title: 'Tarot Oracle', text: 'A tarot reader inside the OP-1.', url: 'https://github.com/SammiBabe666/op1-tarot-reader-for-HK' },
      { title: 'Cathedral of the Hollow Saint', text: 'A haunted hurdy-gurdy synth for the OP-1.', url: 'https://github.com/SammiBabe666/Project_Hollow_Saint' },
      { title: 'Bloodmoon', text: 'A dark organ with a haunted bell, for the OP-1.', url: 'https://github.com/SammiBabe666/Project_Bloodmoon' },
    ],
  },
  {
    id: 'community',
    title: 'Community contributions',
    label: 'shared freely',
    entries: [
      { title: hubStats ? `${numberWord(hubStats.collections, { cap: true })} FX-MIC collections` : 'FX-MIC collections', text: 'Free packs for every genre, from witch house to jungle.', url: 'https://sammibabe666.github.io/unofficial-TE-FX-mic-hub/' },
    ],
  },
  {
    id: 'future',
    title: 'Future releases',
    label: 'still becoming',
    entries: [],
  },
  {
    id: 'influences',
    title: 'Influences & inspirations',
    label: 'the voices in the static',
    entries: [],
  },
];
