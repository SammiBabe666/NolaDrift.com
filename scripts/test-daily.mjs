// Date-mapping tests for the Daily Drift.  node scripts/test-daily.mjs
// Run it under several time zones too, e.g. TZ=Pacific/Kiritimati node scripts/test-daily.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { parseISO, toISO, addDays, entryFor, statusOf, archiveDates, dayIndex, localToday, msUntilMidnight, cyclePosition, zonedToday, siteToday, msUntilZonedMidnight, SITE_TZ } from '../public/js/daily-core.mjs';
import { omenView, experimentView, hubView, archiveView } from '../public/js/daily-render.mjs';

const load = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url)));
let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log('  ✓ ' + name); };

for (const file of ['daily-omens.json', 'daily-experiments.json']) {
  const col = load(file);
  const start = parseISO(col.startDate);
  const N = col.entries.length;
  console.log(file);

  t('first full cycle shows every entry exactly once, in order', () => {
    const seen = new Set();
    for (let i = 0; i < N; i++) {
      const e = entryFor(col, addDays(start, i));
      assert.equal(e.id, col.entries[i].id);
      assert.ok(!seen.has(e.id), `repeat on day ${i + 1}`);
      seen.add(e.id);
    }
    assert.equal(seen.size, N);
  });

  t('after the last entry it recycles from the first, forever', () => {
    assert.equal(entryFor(col, addDays(start, N)).id, col.entries[0].id);
    assert.equal(entryFor(col, addDays(start, N + 41)).id, col.entries[41].id);
    assert.equal(entryFor(col, addDays(start, 5 * N + 7)).id, col.entries[7].id);
    assert.equal(cyclePosition(col, addDays(start, N)), 0);
  });

  t('leap days are ordinary days in the count', () => {
    const feb28 = parseISO('2028-02-28'), feb29 = parseISO('2028-02-29'), mar1 = parseISO('2028-03-01');
    assert.ok(feb29, '2028-02-29 parses');
    assert.equal(parseISO('2027-02-29'), null, '2027-02-29 is rejected');
    assert.equal(dayIndex(col, feb29) - dayIndex(col, feb28), 1);
    assert.equal(dayIndex(col, mar1) - dayIndex(col, feb29), 1);
    assert.notEqual(entryFor(col, feb29).id, entryFor(col, feb28).id);
    assert.notEqual(entryFor(col, mar1).id, entryFor(col, feb29).id);
  });

  t('the same date always gives the same entry (reloads, revisits)', () => {
    const d = parseISO('2027-06-14');
    const a = entryFor(col, d).id;
    for (let k = 0; k < 50; k++) assert.equal(entryFor(col, { ...d }).id, a);
  });

  t('future days are locked; days before the start are not shown', () => {
    const today = parseISO('2027-01-10');
    assert.equal(statusOf(col, parseISO('2027-01-11'), today), 'future');
    assert.equal(statusOf(col, today, today), 'today');
    assert.equal(statusOf(col, parseISO('2027-01-09'), today), 'past');
    assert.equal(statusOf(col, addDays(start, -1), today), 'before');
    const arch = archiveDates(col, today);
    assert.equal(toISO(arch[0]), '2027-01-10');
    assert.equal(toISO(arch.at(-1)), col.startDate);
    assert.ok(arch.every((d) => statusOf(col, d, today) !== 'future'));
  });


}

t(`local today and midnight countdown work in this time zone (${Intl.DateTimeFormat().resolvedOptions().timeZone})`, () => {
  const late = new Date(2027, 2, 13, 23, 59, 30); // around a US DST change
  assert.deepEqual(localToday(late), { y: 2027, m: 3, d: 13 });
  const ms = msUntilMidnight(late);
  assert.ok(ms > 0 && ms <= 31000, `ms=${ms}`);
  assert.deepEqual(localToday(new Date(late.getTime() + ms)), { y: 2027, m: 3, d: 14 });
});

t(`every visitor gets the same day: the site clock (${SITE_TZ}) ignores this machine's time zone`, () => {
  // 03:30 UTC on 8 Dec 2026 is 22:30 on 7 Dec in Cincinnati, but already 8 Dec in London and Tokyo.
  const instant = new Date(Date.UTC(2026, 11, 8, 3, 30));
  assert.deepEqual(siteToday(instant), { y: 2026, m: 12, d: 7 });
  assert.deepEqual(zonedToday(instant, 'Asia/Tokyo'), { y: 2026, m: 12, d: 8 });
  assert.deepEqual(zonedToday(instant, 'America/Los_Angeles'), { y: 2026, m: 12, d: 7 });
  // one second either side of midnight Eastern (05:00 UTC in winter)
  assert.deepEqual(siteToday(new Date(Date.UTC(2026, 11, 8, 4, 59, 59))), { y: 2026, m: 12, d: 7 });
  assert.deepEqual(siteToday(new Date(Date.UTC(2026, 11, 8, 5, 0, 0))), { y: 2026, m: 12, d: 8 });
  // summer (EDT): midnight is 04:00 UTC
  assert.deepEqual(siteToday(new Date(Date.UTC(2027, 6, 1, 3, 59, 59))), { y: 2027, m: 6, d: 30 });
  assert.deepEqual(siteToday(new Date(Date.UTC(2027, 6, 1, 4, 0, 0))), { y: 2027, m: 7, d: 1 });
});

t('the site-time countdown lands exactly on the next site midnight, across daylight-saving changes', () => {
  for (const start of [Date.UTC(2027, 2, 14, 4, 30), Date.UTC(2027, 10, 7, 3, 15), Date.UTC(2026, 11, 7, 12, 0)]) {
    const now = new Date(start);
    const ms = msUntilZonedMidnight(now);
    const before = siteToday(new Date(start + ms - 1000)), after = siteToday(new Date(start + ms));
    assert.deepEqual(before, siteToday(now));
    assert.notDeepEqual(after, siteToday(now));
    assert.ok(ms > 0 && ms <= 25 * 3600000);
  }
});

t('pages built at build time are identical to pages drawn in the browser (no flash, no mismatch)', () => {
  const omens = load('daily-omens.json'), exps = load('daily-experiments.json');
  const p = { omen: '/omen/', exp: '/experiment/', omenArchive: '/omen/archive/', expArchive: '/experiment/archive/' };
  const day = parseISO('2027-01-10');
  assert.equal(omenView(omens, day, day, p).html, omenView(structuredClone(omens), { ...day }, { ...day }, p).html);
  assert.equal(experimentView(exps, day, day, p).html, experimentView(exps, { ...day }, { ...day }, p).html);
  assert.ok(hubView(omens, exps, day, p).includes(entryFor(omens, day).title.replace(/'/g, '&#39;')));
  assert.ok(archiveView(omens, day, 'omen', p).includes('37 days since'));
  // a future date is sealed, never shown
  assert.equal(omenView(omens, addDays(day, 1), day, p).entry, null);
});

console.log(`\n✓ ${passed} checks passed`);
