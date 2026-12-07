// ─────────────────────────────────────────────────────────────
// THE DAILY DRIFT — The Daily Omen and Today's Experiment pages.
//
// Each page is built with the day's entry already in the HTML, so it can be
// read with JavaScript off, on a slow phone, or if a script fails. "The day"
// is the calendar date in the site time zone (SITE_TZ in daily-core.mjs), so
// every visitor sees the same entry. The deploy workflow rebuilds the site
// just after midnight in that time zone; in between, public/js/daily.mjs
// brings an older page up to date in the browser.
//
// Build for a particular day (testing):  DAILY_DATE=2027-03-14 npm run build
// ─────────────────────────────────────────────────────────────
import { readFileSync } from 'node:fs';
import { url, pageHero, esc } from './lib.mjs';
import { parseISO, toISO, siteToday, formatDate, SITE_TZ_LABEL } from '../public/js/daily-core.mjs';
import { omenView, experimentView, archiveView, hubView } from '../public/js/daily-render.mjs';

const P = {
  hub: '/daily/',
  omen: '/omen/',
  omenArchive: '/omen/archive/',
  exp: '/experiment/',
  expArchive: '/experiment/archive/',
};

const readJSON = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));

// The day these pages are built for.
export const buildDay = () => (process.env.DAILY_DATE && parseISO(process.env.DAILY_DATE)) || siteToday();

const root = (view, inner, day) => `<div class="daily-root daily-${view}" data-view="${view}" data-day="${toISO(day)}"
  data-omens="${url('/data/daily-omens.json')}" data-experiments="${url('/data/daily-experiments.json')}"
  data-omen-page="${url(P.omen)}" data-exp-page="${url(P.exp)}"
  data-omen-archive="${url(P.omenArchive)}" data-exp-archive="${url(P.expArchive)}">
${inner}
</div>
<noscript><p class="daily-note">You are reading the pages prepared for ${esc(formatDate(day, 'en-US'))} (${esc(SITE_TZ_LABEL)}). Turn on JavaScript to open past days and to mark experiments as completed.</p></noscript>`;

const scripts = `<script type="module" src="${url('/js/daily.mjs')}"></script>`;

export const dailyPaths = P;

export function dailyPages() {
  const day = buildDay();
  const omens = readJSON('daily-omens.json');
  const exps = readJSON('daily-experiments.json');
  const p = { omen: url(P.omen), exp: url(P.exp), omenArchive: url(P.omenArchive), expArchive: url(P.expArchive) };
  const omen = omenView(omens, day, day, p);
  const exp = experimentView(exps, day, day, p);
  return [
    {
      path: P.hub,
      title: 'The Daily Drift',
      description: 'A new omen and a new creative experiment every day from Nola Drift: The Daily Omen and Today’s Experiment.',
      bodyClass: 'daily-body',
      scripts,
      daily: true,
      body: `${pageHero({ eyebrow: 'the daily drift', title: 'A new omen. A new experiment.', lede: `Two pages turn every day at midnight, ${SITE_TZ_LABEL}, the same for everyone. One to contemplate, one to create.` })}
<section class="band daily-band">${root('hub', hubView(omens, exps, day, p), day)}</section>`,
    },
    {
      path: P.omen,
      title: 'The Daily Omen',
      description: 'The Daily Omen: a short, tarot-inspired message from Nola Drift for every day of the year. A message from the other side of ordinary.',
      bodyClass: 'daily-body omen-body',
      scripts,
      daily: true,
      body: `${pageHero({ eyebrow: 'the daily drift · i', title: 'The Daily Omen', lede: 'A message from the other side of ordinary.' })}
<section class="band daily-band">${root('omen', omen.html, day)}</section>`,
    },
    {
      path: P.omenArchive,
      title: 'Past Omens',
      description: 'Every Daily Omen from Nola Drift so far, by the day it appeared.',
      bodyClass: 'daily-body omen-body',
      scripts,
      daily: true,
      body: `${pageHero({ eyebrow: 'the daily omen · archive', title: 'Past omens', lede: 'Every omen that has surfaced so far, by the day it arrived.', motif: false })}
<section class="band daily-band narrow">${root('omen-archive', archiveView(omens, day, 'omen', p), day)}</section>`,
    },
    {
      path: P.exp,
      title: 'Today’s Experiment',
      description: 'Today’s Experiment: a daily creative challenge from Nola Drift for musicians, artists, writers and the curious. Make something. Break something. Discover something.',
      bodyClass: 'daily-body lab-body',
      scripts,
      daily: true,
      body: `${pageHero({ eyebrow: 'the daily drift · ii', title: 'Today’s Experiment', lede: 'Make something. Break something. Discover something.' })}
<section class="band daily-band">${root('experiment', exp.html, day)}</section>`,
    },
    {
      path: P.expArchive,
      title: 'Past Experiments',
      description: 'Every Today’s Experiment challenge from Nola Drift so far, by the day it appeared.',
      bodyClass: 'daily-body lab-body',
      scripts,
      daily: true,
      body: `${pageHero({ eyebrow: 'today’s experiment · archive', title: 'Past experiments', lede: 'Every experiment so far, by the day it arrived. Completed ones are marked on this device.', motif: false })}
<section class="band daily-band narrow">${root('experiment-archive', archiveView(exps, day, 'experiment', p), day)}</section>`,
    },
  ];
}
