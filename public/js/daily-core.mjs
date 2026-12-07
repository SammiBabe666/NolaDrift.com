// ─────────────────────────────────────────────────────────────
// THE DAILY DRIFT — date logic shared by the website and the tests.
//
// A "date" here is a plain calendar day { y, m, d }. "Today" is the
// calendar date in ONE site time zone (SITE_TZ), so every visitor in the
// world sees the same omen and experiment on the same day, and the pages
// turn at the same instant for everyone. Days are counted with Date.UTC,
// so daylight-saving shifts never move an entry, and leap days are simply
// one more day in the count.
//
// The entry for a date is entries[(days since startDate) mod length]:
// day 1 (startDate) shows entries[0], day 365 shows entries[364], and
// day 366 starts the list over from entries[0]. It simply recycles.
// ─────────────────────────────────────────────────────────────

export const DAY_MS = 86400000;

// The Daily Drift's clock: Nola Drift's home time zone (Cincinnati, Ohio).
// Change it here and the website, the build and the tests all follow.
export const SITE_TZ = 'America/New_York';
export const SITE_TZ_LABEL = 'Eastern time';

export const pad = (n) => String(n).padStart(2, '0');

export const toISO = ({ y, m, d }) => `${y}-${pad(m)}-${pad(d)}`;

// Strict YYYY-MM-DD parser: rejects impossible dates like 2027-02-29.
export function parseISO(s) {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!r) return null;
  const y = +r[1], m = +r[2], d = +r[3];
  const t = new Date(Date.UTC(y, m - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null;
  return { y, m, d };
}

// Today in the visitor's local calendar (kept for reference; the site uses siteToday).
export const localToday = (now = new Date()) => ({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() });

// The calendar date in a given IANA time zone. Falls back to the visitor's
// local date only if the browser cannot do time-zone conversion at all.
const fmtCache = {};
export function zonedToday(now = new Date(), tz = SITE_TZ) {
  try {
    const f = (fmtCache[tz] ||= new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' }));
    const p = Object.fromEntries(f.formatToParts(now).filter((x) => x.type !== 'literal').map((x) => [x.type, +x.value]));
    if (p.year && p.month && p.day) return { y: p.year, m: p.month, d: p.day };
  } catch { /* old browser: fall through */ }
  return localToday(now);
}

// Today on the Daily Drift's clock: the same answer for every visitor.
export const siteToday = (now = new Date()) => zonedToday(now, SITE_TZ);

// Whole days since 1970-01-01 for a calendar date (time zone independent).
export const dayNumber = ({ y, m, d }) => Math.round(Date.UTC(y, m - 1, d) / DAY_MS);

export const daysBetween = (a, b) => dayNumber(b) - dayNumber(a);

export function addDays(date, n) {
  const t = new Date((dayNumber(date) + n) * DAY_MS);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

export const sameDay = (a, b) => dayNumber(a) === dayNumber(b);

// Position of a date in the schedule: 0 on startDate.
export const dayIndex = (collection, date) => daysBetween(parseISO(collection.startDate), date);

// The entry shown on a date.
export const cyclePosition = (collection, date) => {
  const n = collection.entries.length;
  return ((dayIndex(collection, date) % n) + n) % n;
};

export function entryFor(collection, date) {
  return collection.entries[cyclePosition(collection, date)];
}

// 'before' (earlier than startDate), 'past', 'today' or 'future' (never shown publicly).
export function statusOf(collection, date, today) {
  const start = parseISO(collection.startDate);
  if (dayNumber(date) > dayNumber(today)) return 'future';
  if (dayNumber(date) < dayNumber(start)) return 'before';
  return sameDay(date, today) ? 'today' : 'past';
}

// Every date from startDate to today, newest first (the public archive).
export function archiveDates(collection, today) {
  const start = parseISO(collection.startDate);
  const out = [];
  for (let n = daysBetween(start, today); n >= 0; n--) out.push(addDays(start, n));
  return out;
}

// Milliseconds until the next midnight in a time zone (the moment siteToday changes).
// Found by bisection, so it is exact across daylight-saving changes.
export function msUntilZonedMidnight(now = new Date(), tz = SITE_TZ) {
  const t0 = now.getTime(), today = dayNumber(zonedToday(now, tz));
  let lo = 0, hi = 26 * 3600000;
  while (hi - lo > 500) {
    const mid = Math.floor((lo + hi) / 2);
    if (dayNumber(zonedToday(new Date(t0 + mid), tz)) === today) lo = mid; else hi = mid;
  }
  return hi;
}

// Milliseconds until the visitor's next local midnight.
export function msUntilMidnight(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return next - now;
}

export const formatDate = ({ y, m, d }, locale) =>
  new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString(locale || undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export const formatShort = ({ y, m, d }, locale) =>
  new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString(locale || undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
