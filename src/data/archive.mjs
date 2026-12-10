// ─────────────────────────────────────────────────────────────
// THE ARCHIVE — videos, experiments, writing and more
// Featured video: paste the ID from a YouTube link
//   https://www.youtube.com/watch?v=THIS_PART  →  videoId: 'THIS_PART'
// ─────────────────────────────────────────────────────────────
import { hubStats, numberWord } from './stats.mjs';
import { fxHub, op1Projects } from './projects.mjs';

export const featuredVideo = {
  videoId: null, // e.g. 'dQw4w9WgXcQ'
  title: 'Featured video',
  caption: null,
};

// Each shelf lists entries: { title, date?, meta?, text?, url? | path? }.
// A shelf with no entries is left off the page until something is added to it,
// so nothing is ever presented as existing before it does.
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
      { title: 'The Nola Drift Field Guide', text: 'The reference manual for the Drift: its philosophy, places, symbols and language. Free as PDF and EPUB.', path: '/field-guide/' },
    ],
  },
  {
    id: 'development',
    title: 'Development projects',
    label: 'code · instruments · tools',
    // Same names, versions and links as the Workshop (src/data/projects.mjs).
    entries: [
      { title: fxHub.name, text: 'Free FX packs, tools and the Performance Academy.', url: fxHub.url },
      ...op1Projects.map((p) => ({
        title: p.fullName,
        meta: p.version,
        text: p.tagline,
        url: (p.links.find((l) => /github\.com\/[^/]+\/[^/]+$/.test(l.url)) || p.links[0]).url,
      })),
    ],
  },
  {
    id: 'community',
    title: 'Community contributions',
    label: 'shared freely',
    entries: [
      { title: hubStats ? `${numberWord(hubStats.collections, { cap: true })} FX-MIC collections` : 'FX-MIC collections', text: 'Free packs for every genre, from witch house to jungle.', url: 'https://fx.noladrift.com/' },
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
