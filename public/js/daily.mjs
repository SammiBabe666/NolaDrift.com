// ─────────────────────────────────────────────────────────────
// THE DAILY DRIFT — The Daily Omen + Today's Experiment.
// Renders into <div class="daily-root" data-view="…">. No dependencies.
// Date logic lives in daily-core.mjs (shared with the tests).
// ─────────────────────────────────────────────────────────────
import {
  parseISO, toISO, localToday, addDays, sameDay, dayNumber, dayIndex, entryFor, statusOf,
  archiveDates, msUntilMidnight, formatDate, formatShort, cyclePosition,
} from './daily-core.mjs';

const root = document.querySelector('.daily-root');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
const sigil = (name) =>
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

// ── Small helpers ──
const store = {
  get(k, f) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
const DONE_KEY = 'nd-daily-experiments-done';
const doneMap = () => store.get(DONE_KEY, {});

const pageUrl = (path, date) => new URL(path + (date ? `?d=${toISO(date)}` : ''), location.origin).href;

function countdownText() {
  const ms = msUntilMidnight();
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m` : `${Math.max(1, m)}m`;
}

async function share({ title, text, url }, statusEl) {
  try {
    if (navigator.share) { await navigator.share({ title, text, url }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try {
    await navigator.clipboard.writeText(url);
    statusEl.textContent = 'Link copied.';
  } catch {
    statusEl.innerHTML = `Copy this link: <input class="share-field" readonly value="${esc(url)}" aria-label="Share link">`;
    const f = statusEl.querySelector('input'); f.focus(); f.select();
  }
  clearTimeout(statusEl._t); statusEl._t = setTimeout(() => { statusEl.textContent = ''; }, 6000);
}

// Which date is the page showing? (?d=YYYY-MM-DD, otherwise today)
function requestedDate(today) {
  const raw = new URLSearchParams(location.search).get('d');
  if (!raw) return { date: today, note: '' };
  const d = parseISO(raw);
  if (!d) return { date: today, note: 'That date could not be read, so here is today’s instead.' };
  return { date: d, note: '' };
}

const load = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });

// ── Renderers ──
function dayLine(col, date, today, kind) {
  const st = statusOf(col, date, today);
  const n = dayIndex(col, date) + 1;
  const label = kind === 'omen' ? 'omen' : 'experiment';
  if (st === 'today')
    return `<p class="daily-dateline"><span class="mono">${esc(formatDate(date))}</span> <span class="daily-badge">Today’s ${label}</span></p>
<p class="daily-next mono" aria-live="off">a new ${label} arrives at midnight · <span data-countdown>${countdownText()}</span></p>`;
  return `<p class="daily-dateline"><span class="mono">${esc(formatDate(date))}</span> <span class="daily-badge daily-badge-past">From the archive · day ${n}</span></p>`;
}

function dayNav(col, date, today, path, kind) {
  const start = parseISO(col.startDate);
  const prev = addDays(date, -1), next = addDays(date, 1);
  const canPrev = dayNumber(prev) >= dayNumber(start);
  const canNext = dayNumber(next) <= dayNumber(today);
  const isToday = sameDay(date, today);
  return `<nav class="daily-daynav" aria-label="Other days">
  ${canPrev ? `<a class="text-link" href="${pageUrl(path, prev)}" rel="prev">← ${esc(formatShort(prev))}</a>` : '<span></span>'}
  ${isToday ? `<a class="text-link" href="${root.dataset[kind === 'omen' ? 'omenArchive' : 'expArchive']}">the archive</a>` : `<a class="btn btn-ghost" href="${pageUrl(path)}">Return to today</a>`}
  ${canNext ? `<a class="text-link" href="${sameDay(next, today) ? pageUrl(path) : pageUrl(path, next)}" rel="next">${esc(formatShort(next))} →</a>` : '<span></span>'}
</nav>`;
}

function omenCard(o, n, { full = true } = {}) {
  const accent = ACCENT[o.theme] || '#cfccd8';
  return `<article class="omen-card${full ? '' : ' omen-card-mini'}" style="--accent:${accent}" data-symbol="${esc(o.symbol)}">
  <div class="omen-face">
    <span class="omen-corner tl" aria-hidden="true"></span><span class="omen-corner tr" aria-hidden="true"></span><span class="omen-corner bl" aria-hidden="true"></span><span class="omen-corner br" aria-hidden="true"></span>
    <p class="omen-numeral mono">${n ? `No. ${String(n).padStart(3, '0')} · ` : ''}${esc(o.theme.replace('-', ' '))}</p>
    <div class="omen-sigil">${sigil(o.symbol)}</div>
    <h2 class="omen-title">${esc(o.title)}</h2>
    <p class="omen-message">${esc(o.message)}</p>
  </div>
  ${full ? `<div class="omen-reading">
    <h3 class="mono">The interpretation</h3>
    <p>${esc(o.interpretation)}</p>
    <h3 class="mono">A question to carry</h3>
    <p class="omen-question">${esc(o.reflection)}</p>
    <p class="omen-closing">${esc(o.closing)}</p>
  </div>` : ''}
</article>`;
}

function expCard(e, n, date, { full = true } = {}) {
  const done = doneMap()[e.id];
  const dots = { Easy: 1, Medium: 2, Deep: 3 }[e.difficulty] || 1;
  return `<article class="exp-card${full ? '' : ' exp-card-mini'}${done ? ' is-done' : ''}" data-id="${esc(e.id)}">
  <header class="exp-head">
    <p class="exp-no mono">${n ? `Experiment ${String(n).padStart(3, '0')} · ` : ''}${esc(e.category)}</p>
    <h2 class="exp-title">${esc(e.title)}</h2>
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

// ── Views ──
async function viewOmen(today) {
  const col = await load(root.dataset.omens);
  const { date, note } = requestedDate(today);
  const st = statusOf(col, date, today);
  const path = new URL(root.dataset.omenPage, location.origin).pathname;
  if (st === 'future' || st === 'before') {
    root.innerHTML = `<div class="daily-sealed"><p class="daily-badge">${st === 'future' ? 'Not yet' : 'Before the Drift'}</p>
<h2>${st === 'future' ? 'This omen has not surfaced yet.' : 'The Daily Omen had not begun on that day.'}</h2>
<p>${st === 'future' ? 'Each omen arrives on its own day. Come back then.' : `The first omen appeared on ${esc(formatDate(parseISO(col.startDate)))}.`}</p>
<p><a class="btn" href="${pageUrl(path)}">Read today’s omen</a></p></div>`;
    return;
  }
  const o = entryFor(col, date);
  root.innerHTML = `${note ? `<p class="daily-note">${esc(note)}</p>` : ''}
${dayLine(col, date, today, 'omen')}
${omenCard(o, cyclePosition(col, date) + 1)}
<div class="daily-actions">
  <button class="btn" type="button" data-share>Share this omen</button>
  <span class="daily-status mono" role="status" aria-live="polite"></span>
</div>
${dayNav(col, date, today, path, 'omen')}`;
  root.querySelector('[data-share]').addEventListener('click', () =>
    share({ title: `${o.title} · The Daily Omen`, text: `“${o.message}” · The Daily Omen from Nola Drift`, url: pageUrl(path, date) }, root.querySelector('.daily-status')));
  document.title = `${o.title} · The Daily Omen · Nola Drift`;
  requestAnimationFrame(() => root.querySelector('.omen-card')?.classList.add('is-revealed'));
}

async function viewExperiment(today) {
  const col = await load(root.dataset.experiments);
  const { date, note } = requestedDate(today);
  const st = statusOf(col, date, today);
  const path = new URL(root.dataset.expPage, location.origin).pathname;
  if (st === 'future' || st === 'before') {
    root.innerHTML = `<div class="daily-sealed daily-sealed-lab"><p class="daily-badge">${st === 'future' ? 'Not yet' : 'Before the lab opened'}</p>
<h2>${st === 'future' ? 'This experiment is still being prepared.' : 'Today’s Experiment had not begun on that day.'}</h2>
<p>${st === 'future' ? 'Each experiment arrives on its own day. Come back then.' : `The first experiment appeared on ${esc(formatDate(parseISO(col.startDate)))}.`}</p>
<p><a class="btn" href="${pageUrl(path)}">Open today’s experiment</a></p></div>`;
    return;
  }
  const e = entryFor(col, date);
  root.innerHTML = `${note ? `<p class="daily-note">${esc(note)}</p>` : ''}
${dayLine(col, date, today, 'experiment')}
${expCard(e, cyclePosition(col, date) + 1, date)}
<div class="daily-actions">
  <button class="btn" type="button" data-done aria-pressed="false">Mark as completed</button>
  <button class="btn btn-ghost" type="button" data-share>Share this experiment</button>
  <span class="daily-status mono" role="status" aria-live="polite"></span>
</div>
<p class="daily-tally mono" data-tally></p>
${dayNav(col, date, today, path, 'experiment')}`;
  const btn = root.querySelector('[data-done]');
  const card = root.querySelector('.exp-card');
  const status = root.querySelector('.daily-status');
  const sync = () => {
    const map = doneMap(); const done = !!map[e.id];
    btn.setAttribute('aria-pressed', String(done));
    btn.textContent = done ? 'Completed ✓' : 'Mark as completed';
    card.classList.toggle('is-done', done);
    card.querySelector('.exp-done-flag').hidden = !done;
    const n = Object.keys(map).length;
    root.querySelector('[data-tally]').textContent = n ? `You have completed ${n} experiment${n === 1 ? '' : 's'} on this device.` : 'Completion is saved only in this browser. No account needed.';
  };
  btn.addEventListener('click', () => {
    const map = doneMap();
    if (map[e.id]) delete map[e.id]; else map[e.id] = toISO(localToday());
    if (!store.set(DONE_KEY, map)) status.textContent = 'This browser is not allowing saved progress.';
    sync();
  });
  sync();
  root.querySelector('[data-share]').addEventListener('click', () =>
    share({ title: `${e.title} · Today’s Experiment`, text: `Today’s Experiment from Nola Drift: ${e.title}. ${e.description}`, url: pageUrl(path, date) }, status));
  document.title = `${e.title} · Today’s Experiment · Nola Drift`;
}

async function viewArchive(today, kind) {
  const isOmen = kind === 'omen';
  const col = await load(isOmen ? root.dataset.omens : root.dataset.experiments);
  const path = new URL(isOmen ? root.dataset.omenPage : root.dataset.expPage, location.origin).pathname;
  const done = doneMap();
  const dates = archiveDates(col, today);
  // Group by month, newest first.
  const groups = new Map();
  for (const d of dates) {
    const k = new Date(Date.UTC(d.y, d.m - 1, 1)).toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(d);
  }
  const row = (d) => {
    const x = entryFor(col, d);
    const isToday = sameDay(d, today);
    const href = isToday ? pageUrl(path) : pageUrl(path, d);
    const extra = isOmen ? esc(x.theme.replace('-', ' ')) : `${esc(x.category)}${done[x.id] ? ' · <span class="arch-done">✓ completed</span>' : ''}`;
    return `<li class="arch-row${isToday ? ' is-today' : ''}"><a href="${href}">
  <span class="arch-date mono">${esc(formatShort(d))}${isToday ? ' · today' : ''}</span>
  ${isOmen ? `<span class="arch-sigil">${sigil(x.symbol)}</span>` : ''}
  <span class="arch-title">${esc(x.title)}</span>
  <span class="arch-extra mono">${extra}</span></a></li>`;
  };
  root.innerHTML = `<p class="daily-dateline"><span class="mono">${dates.length} day${dates.length === 1 ? '' : 's'} since ${esc(formatDate(parseISO(col.startDate)))}</span></p>
<p class="daily-actions"><a class="btn" href="${pageUrl(path)}">${isOmen ? 'Read today’s omen' : 'Open today’s experiment'}</a></p>
${[...groups].map(([month, ds]) => `<section class="arch-month" aria-label="${esc(month)}"><h2 class="arch-month-h mono">${esc(month)}</h2><ol class="arch-list" reversed>${ds.map(row).join('')}</ol></section>`).join('')}
<p class="daily-note mono">Only days that have already arrived are kept here.</p>`;
}

async function viewHub(today) {
  const [oc, ec] = await Promise.all([load(root.dataset.omens), load(root.dataset.experiments)]);
  const o = entryFor(oc, today), e = entryFor(ec, today);
  const op = new URL(root.dataset.omenPage, location.origin).pathname;
  const ep = new URL(root.dataset.expPage, location.origin).pathname;
  root.innerHTML = `<p class="daily-dateline daily-dateline-hub"><span class="mono">${esc(formatDate(today))}</span></p>
<p class="daily-next mono">new pages arrive at midnight · <span data-countdown>${countdownText()}</span></p>
<div class="daily-pair">
  <section class="daily-panel daily-panel-omen" aria-labelledby="hub-omen-h">
    <p class="daily-kicker mono" id="hub-omen-h">The Daily Omen</p>
    <p class="daily-sub">A message from the other side of ordinary.</p>
    ${omenCard(o, cyclePosition(oc, today) + 1, { full: false })}
    <p class="daily-links"><a class="btn" href="${pageUrl(op)}">Read today’s omen</a> <a class="text-link" href="${root.dataset.omenArchive}">past omens →</a></p>
  </section>
  <section class="daily-panel daily-panel-lab" aria-labelledby="hub-exp-h">
    <p class="daily-kicker mono" id="hub-exp-h">Today’s Experiment</p>
    <p class="daily-sub">Make something. Break something. Discover something.</p>
    ${expCard(e, cyclePosition(ec, today) + 1, today, { full: false })}
    <p class="daily-links"><a class="btn" href="${pageUrl(ep)}">Open today’s experiment</a> <a class="text-link" href="${root.dataset.expArchive}">past experiments →</a></p>
  </section>
</div>`;
  requestAnimationFrame(() => root.querySelector('.omen-card')?.classList.add('is-revealed'));
}

// ── Boot ──
async function render() {
  const today = localToday();
  try {
    const v = root.dataset.view;
    if (v === 'omen') await viewOmen(today);
    else if (v === 'experiment') await viewExperiment(today);
    else if (v === 'omen-archive') await viewArchive(today, 'omen');
    else if (v === 'experiment-archive') await viewArchive(today, 'experiment');
    else await viewHub(today);
    root.setAttribute('aria-busy', 'false');
  } catch (err) {
    root.innerHTML = '<p class="daily-note">The pages could not be opened just now. Please try again in a moment.</p>';
    root.setAttribute('aria-busy', 'false');
    console.warn('daily:', err);
  }
}

if (root) {
  render();
  // Keep the countdown fresh, and turn the page at local midnight if it is showing today.
  const shownDay = localToday();
  setInterval(() => {
    root.querySelectorAll('[data-countdown]').forEach((el) => { el.textContent = countdownText(); });
    if (!sameDay(shownDay, localToday()) && !new URLSearchParams(location.search).get('d')) location.reload();
  }, 30000);
}
