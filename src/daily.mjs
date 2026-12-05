// ─────────────────────────────────────────────────────────────
// THE DAILY DRIFT — page shells for The Daily Omen and Today's Experiment.
// The pages are static; public/js/daily.mjs fills them in with the entry
// for the visitor's local date, from public/data/daily-*.json.
// ─────────────────────────────────────────────────────────────
import { url, pageHero } from './lib.mjs';

const P = {
  hub: '/daily/',
  omen: '/omen/',
  omenArchive: '/omen/archive/',
  exp: '/experiment/',
  expArchive: '/experiment/archive/',
};

const root = (view) => `<div class="daily-root daily-${view}" data-view="${view}" aria-busy="true" aria-live="polite"
  data-omens="${url('/data/daily-omens.json')}" data-experiments="${url('/data/daily-experiments.json')}"
  data-omen-page="${url(P.omen)}" data-exp-page="${url(P.exp)}"
  data-omen-archive="${url(P.omenArchive)}" data-exp-archive="${url(P.expArchive)}">
  <p class="daily-loading mono">opening the pages…</p>
</div>
<noscript><p class="daily-note">The Daily Drift chooses today’s pages in your browser, using your own calendar date. Please turn on JavaScript to read it.</p></noscript>`;

const scripts = `<script type="module" src="${url('/js/daily.mjs')}"></script>`;

export const dailyPaths = P;

export function dailyPages() {
  return [
    {
      path: P.hub,
      title: 'The Daily Drift',
      description: 'A new omen and a new creative experiment every day from Nola Drift: The Daily Omen and Today’s Experiment.',
      bodyClass: 'daily-body',
      scripts,
      body: `${pageHero({ eyebrow: 'the daily drift', title: 'A new omen. A new experiment.', lede: 'Two pages turn every day at midnight, wherever you are. One to contemplate, one to create.' })}
<section class="band daily-band">${root('hub')}</section>`,
    },
    {
      path: P.omen,
      title: 'The Daily Omen',
      description: 'The Daily Omen: a short, tarot-inspired message from Nola Drift for every day of the year. A message from the other side of ordinary.',
      bodyClass: 'daily-body omen-body',
      scripts,
      body: `${pageHero({ eyebrow: 'the daily drift · i', title: 'The Daily Omen', lede: 'A message from the other side of ordinary.' })}
<section class="band daily-band">${root('omen')}</section>`,
    },
    {
      path: P.omenArchive,
      title: 'Past Omens',
      description: 'Every Daily Omen from Nola Drift so far, by the day it appeared.',
      bodyClass: 'daily-body omen-body',
      scripts,
      body: `${pageHero({ eyebrow: 'the daily omen · archive', title: 'Past omens', lede: 'Every omen that has surfaced so far, by the day it arrived.', motif: false })}
<section class="band daily-band narrow">${root('omen-archive')}</section>`,
    },
    {
      path: P.exp,
      title: 'Today’s Experiment',
      description: 'Today’s Experiment: a daily creative challenge from Nola Drift for musicians, artists, writers and the curious. Make something. Break something. Discover something.',
      bodyClass: 'daily-body lab-body',
      scripts,
      body: `${pageHero({ eyebrow: 'the daily drift · ii', title: 'Today’s Experiment', lede: 'Make something. Break something. Discover something.' })}
<section class="band daily-band">${root('experiment')}</section>`,
    },
    {
      path: P.expArchive,
      title: 'Past Experiments',
      description: 'Every Today’s Experiment challenge from Nola Drift so far, by the day it appeared.',
      bodyClass: 'daily-body lab-body',
      scripts,
      body: `${pageHero({ eyebrow: 'today’s experiment · archive', title: 'Past experiments', lede: 'Every experiment so far, by the day it arrived. Completed ones are marked on this device.', motif: false })}
<section class="band daily-band narrow">${root('experiment-archive')}</section>`,
    },
  ];
}
