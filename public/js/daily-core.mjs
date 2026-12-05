// ─────────────────────────────────────────────────────────────
// THE DAILY DRIFT — date logic shared by the website and the tests.
//
// A "date" here is a plain calendar day { y, m, d } in the visitor's
// own time zone. Days are counted with Date.UTC, so daylight-saving
// shifts and time zones never move an entry, and leap days are simply
// one more day in the count.
//
// The entry for a date is:
//   collection.specials[YYYY-MM-DD]                      if present
//   collection.entries[(days since startDate) mod length] otherwise
// So day 1 (startDate) shows entries[0], day 365 shows entries[364],
// and the cycle only repeats once every entry has been shown.
// ─────────────────────────────────────────────────────────────

export const DAY_MS = 86400000;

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

// Today in the visitor's local calendar.
export const localToday = (now = new Date()) => ({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() });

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
export function entryFor(collection, date) {
  const special = collection.specials && collection.specials[toISO(date)];
  if (special) return { ...special, special: true };
  const n = collection.entries.length;
  const i = dayIndex(collection, date);
  return collection.entries[((i % n) + n) % n];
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

// Milliseconds until the visitor's next local midnight.
export function msUntilMidnight(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return next - now;
}

export const formatDate = ({ y, m, d }, locale) =>
  new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString(locale || undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export const formatShort = ({ y, m, d }, locale) =>
  new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString(locale || undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
