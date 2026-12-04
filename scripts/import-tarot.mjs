// Import the Tarot Oracle card library into the website.
//
// Source: Nola Drift's own Tarot Oracle project
//   https://github.com/SammiBabe666/op1-tarot-reader-for-HK  (data/cards/*.txt)
// Usage:
//   node scripts/import-tarot.mjs /path/to/op1-tarot-reader-for-HK
// Writes public/data/tarot.json. Re-run whenever the card text changes.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const repo = process.argv[2];
if (!repo) {
  console.error('usage: node scripts/import-tarot.mjs /path/to/op1-tarot-reader-for-HK');
  process.exit(1);
}

const dir = join(repo, 'data', 'cards');
const files = readdirSync(dir).filter((f) => f.endsWith('.txt')).sort();
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const KEYS = { word: 'word', theme: 'theme', tone: 'tone', kw: 'keywords', glance: 'glance', reflect: 'reflect', ask: 'ask', past: 'past', present: 'present', future: 'future' };

const cards = [];
for (const file of files) {
  let card = null;
  for (const raw of readFileSync(join(dir, file), 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('# ')) continue;
    if (line.startsWith('## ')) {
      const [name, arcana, number] = line.slice(3).split('|').map((s) => s.trim());
      card = { name, slug: slug(name), arcana, number, upright: {}, reversed: {} };
      cards.push(card);
      continue;
    }
    const m = line.match(/^([+-]?)([a-z]+):\s*(.*)$/);
    if (!m || !card) continue;
    const [, sign, key, value] = m;
    if (!sign) card[key] = value;
    else if (KEYS[key]) (sign === '+' ? card.upright : card.reversed)[KEYS[key]] = value;
  }
}

if (cards.length !== 78) {
  console.error(`expected 78 cards, found ${cards.length}`);
  process.exit(1);
}

// Whole-reading synthesis: tone pattern (L favourable, S difficult, T turning) → two templates.
const synthesis = {};
for (const raw of readFileSync(join(repo, 'data', 'synthesis.txt'), 'utf8').split('\n')) {
  const m = raw.match(/^([LST]{3}):\s*(.+)$/);
  if (m) (synthesis[m[1]] ||= []).push(m[2].trim());
}
if (Object.keys(synthesis).length !== 27) {
  console.error(`expected 27 synthesis patterns, found ${Object.keys(synthesis).length}`);
  process.exit(1);
}

const out = {
  synthesis,
  source: 'Tarot Oracle by Nola Drift (github.com/SammiBabe666/op1-tarot-reader-for-HK), GPL-3.0-or-later. Interpretations are original writing grounded in A. E. Waite, The Pictorial Key to the Tarot (1910). Card art: Pamela Colman Smith (1909), public domain.',
  cards,
};
writeFileSync(new URL('../public/data/tarot.json', import.meta.url), JSON.stringify(out));
console.log(`wrote ${cards.length} cards`);
