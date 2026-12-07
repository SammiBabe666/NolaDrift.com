// ─────────────────────────────────────────────────────────────
// THE DAILY DRIFT — markup for The Daily Omen and Today's Experiment.
//
// Pure functions that turn an entry into HTML. The same code runs twice:
//   · at build time (src/daily.mjs), so every page is delivered with the
//     day's omen and experiment already in it and works without JavaScript;
//   · in the browser (daily.mjs), to open past days, mark experiments done
//     and turn the page at midnight.
// No DOM, no window, no storage in here.
// ─────────────────────────────────────────────────────────────
import {
  parseISO, toISO, addDays, sameDay, dayNumber, dayIndex, entryFor, statusOf,
  archiveDates, formatDate, formatShort, cyclePosition, SITE_TZ_LABEL,
} from './daily-core.mjs';

// Dates are always formatted in English: the site is written in English, and the
// build and the browser then produce the same words.
const LOCALE = 'en-US';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ── Sigils: one small line drawing per Omen symbol ──
const SIGIL = {
  moon: '<path d="M40 10a22 22 0 1 0 14 38A18 18 0 0 1 40 10z"/>',
  rose: '<circle cx="32" cy="24" r="12"/><path d="M32 24c-3-4 3-7 5-3s-3 8-8 5-3-10 4-11"/><path d="M32 36v22M32 50c-6-5-11-3-13 1 5 2 10 2 13-1zM32 45c6-5 11-3 13 1-5 2-10 2-13-1z"/>',
  mirror: '<ellipse cx="32" cy="25" rx="14" ry="18"/><ellipse cx="32" cy="25" rx="9" ry="13"/><path d="M32 43v14M25 57h14"/>',
  key: '<circle cx="19" cy="32" r="9"/><circle cx="19" cy="32" r="3"/><path d="M28 32h28M48 32v8M54 32v6"/>',
  candle: '<rect x="25" y="28" width="14" height="26" rx="2"/><path d="M32 28v-4M32 24c-5-5 0-11 0-15 0 4 5 10 0 15z"/><path d="M19 57h26"/>',
  star: '<path d="M32 6l5 20 19 6-19 6-5 20-5-20-19-6 19-6z"/><circle cx="32" cy="32" r="2.5"/>',
  eye: '<path d="M6 32s10-16 26-16 26 16 26 16-10 16-26 16S6 32 6 32z"/><circle cx="32" cy="32" r="8"/><circle cx="32" cy="32" r="3"/>',
  door: '<path d="M18 57V28a14 14 0 0 1 28 0v29z"/><path d="M11 57h42"/><circle cx="40" cy="43" r="1.8"/>',
  bell: '<path d="M19 46c0-15 2-27 13-27s13 12 13 27l4 6H15z"/><path d="M32 12v7M28 55a4 4 0 0 0 8 0"/>',
  chalice: '<path d="M18 10h28c0 15-6 23-14 23S18 25 18 10z"/><path d="M32 33v17M22 56h20M26 50h12"/>',
  spiral: '<path d="M33 31c0-3 4-3 4 1 0 6-9 7-10 0-1-9 12-12 16-3 5 11-6 21-17 17-13-5-12-24 2-28 14-4 25 7 24 20"/>',
  feather: '<path d="M48 8C26 14 16 30 18 54l2 4 4-6c18-6 26-24 24-44z"/><path d="M20 56L44 15M27 44l-6-2M32 36l-6-2M37 28l-6-2"/>',
  thorn: '<path d="M10 55C24 41 36 28 54 9"/><path d="M22 43l-7-3M30 35l7 2M38 27l-7-3M46 18l7 2"/><circle cx="54" cy="9" r="3"/>',
  hourglass: '<path d="M18 8h28M18 56h28M22 8c0 14 19 16 19 24S22 42 22 56M42 8c0 14-19 16-19 24s19 10 19 24"/><path d="M27 50h10"/>',
  wave: '<path d="M6 28c6-8 12-8 18 0s12 8 18 0 12-8 16-2M6 40c6-8 12-8 18 0s12 8 18 0 12-8 16-2M14 52c6-5 12-5 18 0s12 5 18 0"/>',
  flame: '<path d="M32 58c-11 0-16-8-16-16 0-12 12-16 12-30 8 6 20 16 20 30 0 8-5 16-16 16z"/><path d="M32 58c-5 0-7-4-7-8 0-6 7-8 7-14 4 4 7 8 7 14 0 4-2 8-7 8z"/>',
  sun: '<circle cx="32" cy="32" r="10"/><path d="M32 6v9M32 49v9M6 32h9M49 32h9M13 13l6 6M45 45l6 6M13 51l6-6M45 19l6-6"/>',
};
export const sigil = (name) =>
  name === 'moth'
    ? '<svg class="sigil" viewBox="0 0 120 80" aria-hidden="true" focusable="false"><use href="#moth"/></svg>'
    : `<svg class="sigil" viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${SIGIL[name] || SIGIL.star}</svg>`;

// Each theme gets its own restrained accent.
const ACCENT = {
  transformation: '#c9b8e8', identity: '#d7cfe6', grief: '#a9a6c4', healing: '#b9d0cc', 'self-acceptance': '#e3c3cf',
  love: '#d9a3b3', boundaries: '#b7a0a8', rest: '#a8b4cf', creativity: '#d8c39c', confidence: '#e0d3a8',
  loneliness: '#9fb0c8', connection: '#c7b3d6', 'letting-go': '#bcc6d4', rebirth: '#d6b0a0', courage: '#e0a8a0',
  uncertainty: '#a9aec0', joy: '#ead6a6', darkness: '#9b93b4', beauty: '#e2bccd', patience: '#b6c2ae', becoming: '#cbb7e3',
};

// A page address for a date (today's page has no ?d=).
export const pageHref = (path, date) => path + (date ? `?d=${toISO(date)}` : '');

const fmtLong = (d) => formatDate(d, LOCALE);
const fmtShort = (d) => formatShort(d, LOCALE);

// ── Pieces ──
export function dayLine(col, date, today, kind) {
  const st = statusOf(col, date, today);
  const n = dayIndex(col, date) + 1;
  const label = kind === 'omen' ? 'omen' : 'experiment';
  if (st === 'today')
    return `<p class="daily-dateline"><span class="mono">${esc(fmtLong(date))}</span> <span class="daily-badge">Today’s ${label}</span></p>
<p class="daily-next mono">a new ${label} arrives at midnight, ${esc(SITE_TZ_LABEL)}<span class="js-only"> · <span data-countdown></span></span></p>`;
  return `<p class="daily-dateline"><span class="mono">${esc(fmtLong(date))}</span> <span class="daily-badge daily-badge-past">From the archive · day ${n}</span></p>`;
}

export function dayNav(col, date, today, path, archivePath) {
  const start = parseISO(col.startDate);
  const prev = addDays(date, -1), next = addDays(date, 1);
  const canPrev = dayNumber(prev) >= dayNumber(start);
  const canNext = dayNumber(next) <= dayNumber(today);
  const isToday = sameDay(date, today);
  return `<nav class="daily-daynav" aria-label="Other days">
  ${canPrev ? `<a class="text-link" href="${esc(pageHref(path, prev))}" rel="prev">← ${esc(fmtShort(prev))}</a>` : '<span></span>'}
  ${isToday ? `<a class="text-link" href="${esc(archivePath)}">the archive</a>` : `<a class="btn btn-ghost" href="${esc(pageHref(path))}">Return to today</a>`}
  ${canNext ? `<a class="text-link" href="${esc(sameDay(next, today) ? pageHref(path) : pageHref(path, next))}" rel="next">${esc(fmtShort(next))} →</a>` : '<span></span>'}
</nav>`;
}

export function omenCard(o, n, { full = true, headingLevel = 2 } = {}) {
  const accent = ACCENT[o.theme] || '#cfccd8';
  const h = `h${headingLevel}`, h2 = `h${headingLevel + 1}`;
  return `<article class="omen-card${full ? '' : ' omen-card-mini'}" style="--accent:${accent}" data-symbol="${esc(o.symbol)}" data-id="${esc(o.id)}">
  <div class="omen-face">
    <span class="omen-corner tl" aria-hidden="true"></span><span class="omen-corner tr" aria-hidden="true"></span><span class="omen-corner bl" aria-hidden="true"></span><span class="omen-corner br" aria-hidden="true"></span>
    <p class="omen-numeral mono">${n ? `No. ${String(n).padStart(3, '0')} · ` : ''}${esc(o.theme.replace('-', ' '))}</p>
    <div class="omen-sigil">${sigil(o.symbol)}</div>
    <${h} class="omen-title">${esc(o.title)}</${h}>
    <p class="omen-message">${esc(o.message)}</p>
  </div>
  ${full ? `<div class="omen-reading">
    <${h2} class="mono">The interpretation</${h2}>
    <p>${esc(o.interpretation)}</p>
    <${h2} class="mono">A question to carry</${h2}>
    <p class="omen-question">${esc(o.reflection)}</p>
    <p class="omen-closing">${esc(o.closing)}</p>
  </div>` : ''}
</article>`;
}

export function expCard(e, n, { full = true, done = false, headingLevel = 2 } = {}) {
  const dots = { Easy: 1, Medium: 2, Deep: 3 }[e.difficulty] || 1;
  const h = `h${headingLevel}`;
  return `<article class="exp-card${full ? '' : ' exp-card-mini'}${done ? ' is-done' : ''}" data-id="${esc(e.id)}">
  <header class="exp-head">
    <p class="exp-no mono">${n ? `Experiment ${String(n).padStart(3, '0')} · ` : ''}${esc(e.category)}</p>
    <${h} class="exp-title">${esc(e.title)}</${h}>
    <p class="exp-desc">${esc(e.description)}</p>
    <ul class="exp-meta mono" aria-label="About this experiment">
      ${e.time ? `<li><span aria-hidden="true">◷</span> ${esc(e.time)}</li>` : ''}
      ${e.difficulty ? `<li><span class="exp-dots" aria-hidden="true">${'●'.repeat(dots)}${'○'.repeat(3 - dots)}</span> ${esc(e.difficulty)}</li>` : ''}
      <li class="exp-done-flag"${done ? '' : ' hidden'}>✓ completed</li>
    </ul>
  </header>
  ${full ? `<ol class="exp-steps">${e.instructions.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
  <p class="exp-closing">${esc(e.closing)}</p>` : ''}
</article>`;
}

// ── Whole views. `p` holds the page paths: { omen, exp, omenArchive, expArchive }. ──
function sealed(col, st, kind, path) {
  const omen = kind === 'omen';
  return `<div class="daily-sealed${omen ? '' : ' daily-sealed-lab'}"><p class="daily-badge">${st === 'future' ? 'Not yet' : omen ? 'Before the Drift' : 'Before the lab opened'}</p>
<h2>${st === 'future' ? (omen ? 'This omen has not surfaced yet.' : 'This experiment is still being prepared.') : omen ? 'The Daily Omen had not begun on that day.' : 'Today’s Experiment had not begun on that day.'}</h2>
<p>${st === 'future' ? `Each ${omen ? 'omen' : 'experiment'} arrives on its own day. Come back then.` : `The first ${omen ? 'omen' : 'experiment'} appeared on ${esc(fmtLong(parseISO(col.startDate)))}.`}</p>
<p><a class="btn" href="${esc(pageHref(path))}">${omen ? 'Read today’s omen' : 'Open today’s experiment'}</a></p></div>`;
}

const noteHtml = (note) => (note ? `<p class="daily-note" role="status">${esc(note)}</p>` : '');

export function omenView(col, date, today, p, { note = '' } = {}) {
  const st = statusOf(col, date, today);
  if (st === 'future' || st === 'before') return { html: sealed(col, st, 'omen', p.omen), entry: null };
  const o = entryFor(col, date);
  return {
    entry: o,
    html: `${noteHtml(note)}
${dayLine(col, date, today, 'omen')}
${omenCard(o, cyclePosition(col, date) + 1)}
<div class="daily-actions js-only">
  <button class="btn" type="button" data-share>Share this omen</button>
  <span class="daily-status mono" role="status" aria-live="polite"></span>
</div>
${dayNav(col, date, today, p.omen, p.omenArchive)}`,
  };
}

export function experimentView(col, date, today, p, { note = '', done = {} } = {}) {
  const st = statusOf(col, date, today);
  if (st === 'future' || st === 'before') return { html: sealed(col, st, 'experiment', p.exp), entry: null };
  const e = entryFor(col, date);
  return {
    entry: e,
    html: `${noteHtml(note)}
${dayLine(col, date, today, 'experiment')}
${expCard(e, cyclePosition(col, date) + 1, { done: !!done[e.id] })}
<div class="daily-actions js-only">
  <button class="btn" type="button" data-done aria-pressed="false">Mark as completed</button>
  <button class="btn btn-ghost" type="button" data-share>Share this experiment</button>
  <span class="daily-status mono" role="status" aria-live="polite"></span>
</div>
<p class="daily-tally mono js-only" data-tally></p>
${dayNav(col, date, today, p.exp, p.expArchive)}`,
  };
}

export function archiveView(col, today, kind, p, { done = {} } = {}) {
  const isOmen = kind === 'omen';
  const path = isOmen ? p.omen : p.exp;
  const dates = archiveDates(col, today);
  const groups = new Map(); // by month, newest first
  for (const d of dates) {
    const k = new Date(Date.UTC(d.y, d.m - 1, 1)).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric', timeZone: 'UTC' });
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(d);
  }
  const row = (d) => {
    const x = entryFor(col, d);
    const isToday = sameDay(d, today);
    const href = isToday ? pageHref(path) : pageHref(path, d);
    const extra = isOmen ? esc(x.theme.replace('-', ' ')) : `${esc(x.category)}${done[x.id] ? ' · <span class="arch-done">✓ completed</span>' : ''}`;
    return `<li class="arch-row${isToday ? ' is-today' : ''}"><a href="${esc(href)}">
  <span class="arch-date mono">${esc(fmtShort(d))}${isToday ? ' · today' : ''}</span>
  ${isOmen ? `<span class="arch-sigil">${sigil(x.symbol)}</span>` : ''}
  <span class="arch-title">${esc(x.title)}</span>
  <span class="arch-extra mono">${extra}</span></a></li>`;
  };
  return `<p class="daily-dateline"><span class="mono">${dates.length} day${dates.length === 1 ? '' : 's'} since ${esc(fmtLong(parseISO(col.startDate)))}</span></p>
<p class="daily-actions"><a class="btn" href="${esc(pageHref(path))}">${isOmen ? 'Read today’s omen' : 'Open today’s experiment'}</a></p>
${[...groups].map(([month, ds]) => `<section class="arch-month" aria-label="${esc(month)}"><h2 class="arch-month-h mono">${esc(month)}</h2><ol class="arch-list" reversed>${ds.map(row).join('')}</ol></section>`).join('')}
<p class="daily-note mono">Only days that have already arrived are kept here.</p>`;
}

export function hubView(oc, ec, today, p) {
  const o = entryFor(oc, today), e = entryFor(ec, today);
  return `<p class="daily-dateline daily-dateline-hub"><span class="mono">${esc(fmtLong(today))}</span></p>
<p class="daily-next mono">new pages arrive at midnight, ${esc(SITE_TZ_LABEL)}<span class="js-only"> · <span data-countdown></span></span></p>
<div class="daily-pair">
  <section class="daily-panel daily-panel-omen" aria-labelledby="hub-omen-h">
    <h2 class="daily-kicker mono" id="hub-omen-h">The Daily Omen</h2>
    <p class="daily-sub">A message from the other side of ordinary.</p>
    ${omenCard(o, cyclePosition(oc, today) + 1, { full: false, headingLevel: 3 })}
    <p class="daily-links"><a class="btn" href="${esc(pageHref(p.omen))}">Read today’s omen</a> <a class="text-link" href="${esc(p.omenArchive)}">past omens →</a></p>
  </section>
  <section class="daily-panel daily-panel-lab" aria-labelledby="hub-exp-h">
    <h2 class="daily-kicker mono" id="hub-exp-h">Today’s Experiment</h2>
    <p class="daily-sub">Make something. Break something. Discover something.</p>
    ${expCard(e, cyclePosition(ec, today) + 1, { full: false, headingLevel: 3 })}
    <p class="daily-links"><a class="btn" href="${esc(pageHref(p.exp))}">Open today’s experiment</a> <a class="text-link" href="${esc(p.expArchive)}">past experiments →</a></p>
  </section>
</div>`;
}
