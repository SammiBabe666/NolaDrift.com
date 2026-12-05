// Date-mapping tests for the Daily Drift.  node scripts/test-daily.mjs
// Run it under several time zones too, e.g. TZ=Pacific/Kiritimati node scripts/test-daily.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { parseISO, toISO, addDays, entryFor, statusOf, archiveDates, dayIndex, localToday, msUntilMidnight } from '../public/js/daily-core.mjs';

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

  t('the cycle repeats only after every entry was used', () => {
    assert.equal(entryFor(col, addDays(start, N)).id, col.entries[0].id);
    assert.equal(entryFor(col, addDays(start, N + 41)).id, col.entries[41].id);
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

  t('specials override a single date without shifting the rest', () => {
    const c2 = { ...col, specials: { '2027-10-31': { ...col.entries[0], id: 'special-halloween', title: 'Special' } } };
    assert.equal(entryFor(c2, parseISO('2027-10-31')).id, 'special-halloween');
    assert.equal(entryFor(c2, parseISO('2027-11-01')).id, entryFor(col, parseISO('2027-11-01')).id);
  });

  t('adding a second year before day 366 keeps the first year unchanged', () => {
    const extra = col.entries.map((e, i) => ({ ...e, id: `${e.id}-y2` }));
    const c2 = { ...col, entries: [...col.entries, ...extra] };
    for (let i = 0; i < N; i++) assert.equal(entryFor(c2, addDays(start, i)).id, entryFor(col, addDays(start, i)).id);
    assert.equal(entryFor(c2, addDays(start, N)).id, `${col.entries[0].id}-y2`);
  });
}

t(`local today and midnight countdown work in this time zone (${Intl.DateTimeFormat().resolvedOptions().timeZone})`, () => {
  const late = new Date(2027, 2, 13, 23, 59, 30); // around a US DST change
  assert.deepEqual(localToday(late), { y: 2027, m: 3, d: 13 });
  const ms = msUntilMidnight(late);
  assert.ok(ms > 0 && ms <= 31000, `ms=${ms}`);
  assert.deepEqual(localToday(new Date(late.getTime() + ms)), { y: 2027, m: 3, d: 14 });
});

console.log(`\n✓ ${passed} checks passed`);
