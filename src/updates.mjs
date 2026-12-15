// ─────────────────────────────────────────────────────────────
// WHAT'S NEW IN THE DRIFT — the small strip on the threshold (/)
// and the full list at /updates/. Content lives in src/data/updates.json;
// the markup in src/updates-render.mjs.
// ─────────────────────────────────────────────────────────────
import { url, pageHero } from './lib.mjs';
import { sortedUpdates } from './data/updates.mjs';
import { whatsNewSection, updatesList } from './updates-render.mjs';

// The threshold strip: the three newest, and a way to the rest.
export function whatsNew(n = 3) {
  return whatsNewSection(sortedUpdates(), n);
}

// /updates/ — every update, newest first.
export function updatesPage() {
  return {
    path: '/updates/',
    sources: ['src/data/updates.mjs', 'src/data/updates.json', 'src/updates.mjs', 'src/updates-render.mjs'],
    title: 'What’s New in the Drift',
    description: 'Recent additions across Nola Drift’s world: music, the Daily Drift, the Workshop, The Low Way and the FX Mic Hub.',
    body: `
${pageHero({ eyebrow: 'updates', title: 'What’s new in the drift', lede: 'Recent additions to the music, the writing, the Daily Drift and the workshop, newest first.' })}
${updatesList(sortedUpdates())}
<p class="band center"><a class="btn btn-ghost" href="${url('/')}">Back to the threshold</a></p>`,
  };
}
