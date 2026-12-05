// Validate the Daily Drift content libraries.
//   node scripts/validate-daily.mjs
// Checks: entry count (a multiple of 365, one year per 365), start date, unique ids,
// unique titles, required fields, empty content, allowed symbols/themes/categories/
// difficulties, special dates, and duplicate or near-duplicate wording.
import { readFileSync } from 'node:fs';
import { parseISO } from '../public/js/daily-core.mjs';

const SYMBOLS = ['moon', 'moth', 'rose', 'mirror', 'key', 'candle', 'star', 'eye', 'door', 'bell', 'chalice', 'spiral', 'feather', 'thorn', 'hourglass', 'wave', 'flame', 'sun'];
const THEMES = ['transformation', 'identity', 'grief', 'healing', 'self-acceptance', 'love', 'boundaries', 'rest', 'creativity', 'confidence', 'loneliness', 'connection', 'letting-go', 'rebirth', 'courage', 'uncertainty', 'joy', 'darkness', 'beauty', 'patience', 'becoming'];
const CATEGORIES = ['Sound Design', 'Electronic Music', 'Sampling', 'Instrument Experimentation', 'Vocal Experimentation', 'Ambient Music', 'Rhythm', 'Field Recording', 'Creative Writing', 'Photography', 'Visual Art', 'Improvisation', 'Collaboration', 'Unconventional', 'General Creativity'];
const DIFFICULTY = ['Easy', 'Medium', 'Deep'];

const STOP = new Set('the a an of to and is in it you your be can that not are for or as with this what on but by at from do does have has its into each one use make record create piece short sound sounds i me my we our so if no'.split(' '));
const words = (s) => new Set(String(s).toLowerCase().match(/[a-z']+/g)?.filter((w) => !STOP.has(w)) || []);
const overlap = (a, b) => { let n = 0; for (const w of a) if (b.has(w)) n++; return n / Math.max(1, Math.min(a.size, b.size)); };
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

let errors = 0, warnings = 0;
const err = (m) => { errors++; console.error('  ✗ ' + m); };
const warn = (m) => { warnings++; console.warn('  ! ' + m); };

function check(file, kind) {
  console.log(`\n${file}`);
  const col = JSON.parse(readFileSync(new URL(`../public/data/${file}`, import.meta.url)));
  const E = col.entries || [];
  const prefix = kind === 'omen' ? 'omen-' : 'experiment-';
  if (!parseISO(col.startDate)) err(`startDate "${col.startDate}" is not a valid YYYY-MM-DD date`);
  if (E.length === 0 || E.length % 365 !== 0) err(`${E.length} entries: expected 365 per year of content (365, 730, …)`);
  const fields = kind === 'omen' ? ['id', 'title', 'message', 'interpretation', 'reflection', 'closing', 'symbol', 'theme'] : ['id', 'title', 'description', 'instructions', 'time', 'difficulty', 'category', 'closing'];
  const ids = new Set(), titles = new Map();
  E.forEach((e, i) => {
    const at = `#${i + 1} ${e.id || '(no id)'}`;
    for (const f of fields) {
      const v = e[f];
      if (v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && (!v.length || v.some((x) => !String(x).trim())))) err(`${at}: missing or empty "${f}"`);
    }
    if (!new RegExp(`^${prefix}\\d{3,}$`).test(e.id || '')) err(`${at}: id must look like ${prefix}001`);
    if (ids.has(e.id)) err(`${at}: duplicate id`); ids.add(e.id);
    const t = norm(e.title);
    if (titles.has(t)) err(`${at}: duplicate title "${e.title}" (also ${titles.get(t)})`); titles.set(t, e.id);
    if (kind === 'omen') {
      if (!SYMBOLS.includes(e.symbol)) err(`${at}: unknown symbol "${e.symbol}"`);
      if (!THEMES.includes(e.theme)) err(`${at}: unknown theme "${e.theme}"`);
    } else {
      if (!CATEGORIES.includes(e.category)) err(`${at}: invalid category "${e.category}"`);
      if (!DIFFICULTY.includes(e.difficulty)) err(`${at}: invalid difficulty "${e.difficulty}"`);
      if ((e.instructions || []).length < 2) err(`${at}: needs at least two instructions`);
    }
  });
  // Exact and near-duplicate wording.
  const textFields = kind === 'omen' ? ['message', 'interpretation', 'reflection', 'closing'] : ['description', 'closing'];
  for (const f of textFields) {
    const seen = new Map();
    E.forEach((e) => { const k = norm(e[f]); if (seen.has(k)) err(`${e.id}: "${f}" is identical to ${seen.get(k)}`); seen.set(k, e.id); });
  }
  const W = E.map((e) => Object.fromEntries([...textFields, 'title'].map((f) => [f, words(e[f])])));
  const steps = kind === 'experiment' ? E.map((e) => words(e.instructions.join(' '))) : null;
  for (let i = 0; i < E.length; i++)
    for (let j = i + 1; j < E.length; j++) {
      for (const f of kind === 'omen' ? ['message', 'reflection'] : ['description']) {
        const a = W[i][f], b = W[j][f];
        if (a.size >= 3 && b.size >= 3 && overlap(a, b) >= 0.8) err(`${E[i].id} and ${E[j].id}: near-duplicate ${f}`);
      }
      if (steps && steps[i].size >= 6 && overlap(steps[i], steps[j]) >= 0.7) err(`${E[i].id} and ${E[j].id}: near-duplicate instructions`);
    }
  // Special dates (seasonal entries) must be valid dates with complete entries.
  for (const [d, s] of Object.entries(col.specials || {})) {
    if (!parseISO(d)) err(`special "${d}" is not a valid date`);
    for (const f of fields.filter((f) => f !== 'id')) if (!s[f]) err(`special ${d}: missing "${f}"`);
  }
  console.log(`  ${E.length} entries, ${ids.size} unique ids, ${titles.size} unique titles, ${Object.keys(col.specials || {}).length} specials`);
  return E.length;
}

check('daily-omens.json', 'omen');
check('daily-experiments.json', 'experiment');
console.log(`\n${errors ? `✗ ${errors} problem(s)` : '✓ Daily Drift content is valid'}${warnings ? `, ${warnings} warning(s)` : ''}`);
process.exit(errors ? 1 : 0);
