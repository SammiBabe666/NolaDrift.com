// ─────────────────────────────────────────────────────────────
// THE DAILY DRIFT — The Daily Omen + Today's Experiment (browser side).
//
// Every Daily Drift page arrives with the day's entry already in its HTML
// (rendered at build time, see src/daily.mjs), so it reads fine with no
// JavaScript at all. This script only adds what needs a browser:
//   · keeps the page right if it was built on an earlier day,
//   · opens past days (?d=YYYY-MM-DD),
//   · sharing, "mark as completed", the midnight countdown and page turn.
// If anything here fails, the pre-rendered entry simply stays on the page.
// Date logic: daily-core.mjs. Markup: daily-render.mjs (shared with the build).
// ─────────────────────────────────────────────────────────────
import { parseISO, toISO, sameDay, siteToday, msUntilZonedMidnight, SITE_TZ_LABEL } from './daily-core.mjs';
import { esc, pageHref, omenView, experimentView, archiveView, hubView } from './daily-render.mjs';

const root = document.querySelector('.daily-root');

const store = {
  get(k, f) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
const DONE_KEY = 'nd-daily-experiments-done';
const doneMap = () => store.get(DONE_KEY, {});

const paths = root && {
  omen: root.dataset.omenPage, exp: root.dataset.expPage,
  omenArchive: root.dataset.omenArchive, expArchive: root.dataset.expArchive,
};
const absUrl = (path, date) => new URL(pageHref(path, date), location.origin).href;

function countdownText() {
  const ms = msUntilZonedMidnight();
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m` : `${Math.max(1, m)}m`;
}
const tickCountdown = () => root.querySelectorAll('[data-countdown]').forEach((el) => { el.textContent = countdownText(); });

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

// Which date is the page asked to show? (?d=YYYY-MM-DD, otherwise today)
function requestedDate(today) {
  const raw = new URLSearchParams(location.search).get('d');
  if (!raw) return { date: today, asked: false, note: '' };
  const d = parseISO(raw);
  if (!d) return { date: today, asked: true, note: 'That date could not be read, so here is today’s instead.' };
  return { date: d, asked: true, note: '' };
}

// Fetch a JSON file, giving up after a few seconds rather than hanging.
function load(url) {
  const ctl = 'AbortController' in window ? new AbortController() : null;
  const timer = ctl && setTimeout(() => ctl.abort(), 8000);
  return fetch(url, ctl ? { signal: ctl.signal } : undefined)
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then((j) => { if (!j || !Array.isArray(j.entries) || !j.entries.length || !parseISO(j.startDate)) throw new Error('bad data'); return j; })
    .finally(() => timer && clearTimeout(timer));
}

// ── Behaviour for whatever is on the page (pre-rendered or freshly rendered) ──
function wireShare(kind, date) {
  const btn = root.querySelector('[data-share]');
  if (!btn) return;
  const status = root.querySelector('.daily-status');
  btn.addEventListener('click', () => {
    if (kind === 'omen') {
      const title = root.querySelector('.omen-title')?.textContent || 'The Daily Omen';
      const msg = root.querySelector('.omen-message')?.textContent || '';
      share({ title: `${title} · The Daily Omen`, text: `“${msg}” · The Daily Omen from Nola Drift`, url: absUrl(paths.omen, date) }, status);
    } else {
      const title = root.querySelector('.exp-title')?.textContent || 'Today’s Experiment';
      const desc = root.querySelector('.exp-desc')?.textContent || '';
      share({ title: `${title} · Today’s Experiment`, text: `Today’s Experiment from Nola Drift: ${title}. ${desc}`, url: absUrl(paths.exp, date) }, status);
    }
  });
}

function wireDone() {
  const btn = root.querySelector('[data-done]');
  const card = root.querySelector('.exp-card');
  if (!btn || !card) return;
  const id = card.dataset.id;
  const status = root.querySelector('.daily-status');
  const tally = root.querySelector('[data-tally]');
  const sync = () => {
    const map = doneMap(); const done = !!map[id];
    btn.setAttribute('aria-pressed', String(done));
    btn.textContent = done ? 'Completed ✓' : 'Mark as completed';
    card.classList.toggle('is-done', done);
    const flag = card.querySelector('.exp-done-flag'); if (flag) flag.hidden = !done;
    const n = Object.keys(map).length;
    if (tally) tally.textContent = n ? `You have completed ${n} experiment${n === 1 ? '' : 's'} on this device.` : 'Completion is saved only in this browser. No account needed.';
  };
  btn.addEventListener('click', () => {
    const map = doneMap();
    if (map[id]) delete map[id]; else map[id] = toISO(siteToday());
    if (!store.set(DONE_KEY, map)) status.textContent = 'This browser is not allowing saved progress.';
    sync();
  });
  sync();
}

function finish(view, date) {
  root.classList.add('is-live');
  if (view === 'omen') wireShare('omen', date);
  if (view === 'experiment') { wireShare('experiment', date); wireDone(); }
  tickCountdown();
}

function setTitle(view, entry) {
  if (!entry) return;
  if (view === 'omen') document.title = `${entry.title} · The Daily Omen · Nola Drift`;
  if (view === 'experiment') document.title = `${entry.title} · Today’s Experiment · Nola Drift`;
}

// ── Boot ──
async function render() {
  const view = root.dataset.view;
  const today = siteToday();
  const built = parseISO(root.dataset.day);
  const { date, asked, note } = requestedDate(today);
  // Nothing to do when the built page already shows today and no other day was asked for,
  // except on pages that show this browser's own "completed" marks.
  const current = built && sameDay(built, today) && !asked;
  if (current && (view === 'omen' || view === 'hub')) { finish(view, date); return; }

  try {
    let html, entry = null;
    if (view === 'omen') ({ html, entry } = omenView(await load(root.dataset.omens), date, today, paths, { note }));
    else if (view === 'experiment') ({ html, entry } = experimentView(await load(root.dataset.experiments), date, today, paths, { note, done: doneMap() }));
    else if (view === 'omen-archive') html = archiveView(await load(root.dataset.omens), today, 'omen', paths);
    else if (view === 'experiment-archive') html = archiveView(await load(root.dataset.experiments), today, 'experiment', paths, { done: doneMap() });
    else html = hubView(...(await Promise.all([load(root.dataset.omens), load(root.dataset.experiments)])), today, paths);
    root.innerHTML = html;
    root.dataset.day = toISO(today);
    setTitle(view, entry);
    finish(view, date);
  } catch (err) {
    // Keep the pre-rendered pages and say plainly what happened.
    console.warn('daily:', err);
    const msg = !built
      ? 'The pages could not be opened just now. Please check your connection and try again in a moment.'
      : asked
        ? 'That day could not be opened just now, so the most recent pages are shown instead. Please try again in a moment.'
        : !sameDay(built, today)
          ? `Today’s pages could not be opened just now, so these are the most recent ones, from ${built.m}/${built.d}/${built.y} (${SITE_TZ_LABEL}). Please try again in a moment.`
          : '';
    if (msg) root.insertAdjacentHTML('afterbegin', `<p class="daily-note daily-error" role="alert">${esc(msg)}</p>`);
    finish(view, built || today);
  }
}

if (root) {
  render();
  // Keep the countdown fresh, and turn the page at midnight (site time) if it is showing today.
  const shownDay = siteToday();
  setInterval(() => {
    tickCountdown();
    if (!sameDay(shownDay, siteToday()) && !new URLSearchParams(location.search).get('d')) location.reload();
  }, 30000);
}
