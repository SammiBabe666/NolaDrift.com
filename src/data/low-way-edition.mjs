// ─────────────────────────────────────────────────────────────
// The edition of The Low Way: one number and date shown by the website, every PDF and every EPUB.
// The words themselves live in src/content/the-low-way.html (I–VII), src/data/oath.mjs (VIII),
// src/content/the-low-way-expansion.html (IX–XV) and src/content/the-low-way-written-language.html (XVI).
// To publish a new edition: change the words, raise `number`, set `date`, add a line to `history`,
// then `npm run book` (it archives nothing by itself: move the old files to downloads/archive/ first).
// ─────────────────────────────────────────────────────────────

export const edition = {
  number: '2.0',
  date: '2026-12-13',
  title: 'The Low Way',
  subtitle: 'The Parallel Manuscript',
  line: 'One philosophy. Two written forms. A path carried through ink.',
  by: 'Nola Drift — The Static Oracle',
};

// The downloadable editions of this release (in public/downloads/). The Parallel Manuscript and the
// Drift Glyph Edition are PDF only: EPUB reading apps often replace a book's own font with theirs, and
// then the glyph text shows as ordinary letters (decided by Nola Drift, 2026-12-14). epub: null = no EPUB.
const v = edition.number;
export const editions = {
  parallel: { name: 'The Parallel Manuscript', note: 'English and Drift Glyphs side by side', pdf: `Nola-Drift-The-Low-Way-Parallel-Manuscript-v${v}.pdf`, epub: null },
  english: { name: 'The English Edition', note: 'the original philosophy, for reading and printing', pdf: `Nola-Drift-The-Low-Way-English-Edition-v${v}.pdf`, epub: `Nola-Drift-The-Low-Way-English-Edition-v${v}.epub` },
  glyph: { name: 'The Drift Glyph Edition', note: 'the whole philosophy in the written language of the Drift', pdf: `Nola-Drift-The-Low-Way-Drift-Glyph-Edition-v${v}.pdf`, epub: null },
};

// Every edition ever published. Earlier files are kept in public/downloads/archive/.
export const history = [
  { number: '2.0', date: '2026-12-13', note: 'The Parallel Manuscript: the English and Drift Glyph editions side by side; a Drift Glyph edition; the Oath sealed at the close. Same words as 1.1.' },
  { number: '1.1', date: '2026-12-13', note: 'Part XVI, The Written Language of the Drift, added.', files: ['Nola-Drift-The-Low-Way-v1.1.pdf', 'Nola-Drift-The-Low-Way-v1.1.epub'] },
  { number: '1.0', date: '2026-12-12', note: 'Parts I–XV and the Oath of The Low Way.', files: ['Nola-Drift-The-Low-Way-v1.0.pdf', 'Nola-Drift-The-Low-Way-v1.0.epub'] },
];
