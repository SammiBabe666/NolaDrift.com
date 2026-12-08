// ─────────────────────────────────────────────────────────────
// THE DAILY DRIFT — forwarding pages.
//
// The Daily Drift (The Daily Omen and The Daily Experiment) now lives on its
// own site: https://sammibabe666.github.io/the-daily-drift-tool/
// The old addresses here forward there, so links and bookmarks keep working.
// ─────────────────────────────────────────────────────────────
import { pageHero, esc } from './lib.mjs';
import { dailyDrift } from './data/site.mjs';
import { parseISO, siteToday } from '../public/js/daily-core.mjs';

const DAILY_URL = dailyDrift.url;
const P = {
  hub: '/daily/',
  omen: '/omen/',
  omenArchive: '/omen/archive/',
  exp: '/experiment/',
  expArchive: '/experiment/archive/',
};

// The day these pages are built for.
export const buildDay = () => (process.env.DAILY_DATE && parseISO(process.env.DAILY_DATE)) || siteToday();

export const dailyPaths = P;

// The Daily Drift now lives on its own site. These old addresses stay as
// gentle forwarding pages, so existing links and bookmarks still arrive.
export function dailyPages() {
  const to = (path) => DAILY_URL.replace(/\/$/, '') + path;
  const forward = (path, title, dest, line) => ({
    path,
    title,
    description: 'The Daily Drift has moved to its own home: one omen and one experiment every day from Nola Drift.',
    noindex: true,
    head: `<meta http-equiv="refresh" content="0; url=${esc(dest)}">
<script>location.replace(${JSON.stringify(dest)} + location.hash)</script>`,
    body: `${pageHero({ eyebrow: 'the daily drift', title: 'The Daily Drift has moved', lede: `${line} <a href="${esc(dest)}">Follow the moth to its new home →</a>`, motif: false })}`,
  });
  return [
    forward(P.hub, 'The Daily Drift', to('/'), 'One omen and one experiment every day, now in a place of their own.'),
    forward(P.omen, 'The Daily Omen', to('/'), 'Today’s omen is waiting on the Daily Drift.'),
    forward(P.omenArchive, 'Past Omens', to('/archive/'), 'Every past omen is in the Daily Drift archive.'),
    forward(P.exp, 'Today’s Experiment', to('/'), 'Today’s experiment is waiting on the Daily Drift.'),
    forward(P.expArchive, 'Past Experiments', to('/archive/'), 'Every past experiment is in the Daily Drift archive.'),
  ];
}
