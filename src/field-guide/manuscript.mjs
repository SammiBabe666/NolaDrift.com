// ─────────────────────────────────────────────────────────────
// The Nola Drift Field Guide: manuscript reader.
//
// Reads manuscript/MASTER-MANUSCRIPT.md (a small, fixed subset of Markdown)
// into a structure that the website, the PDF and the EPUB all render from.
// No dependencies. The same file is copied into the website repository
// (src/field-guide/manuscript.mjs) so both read the text the same way.
//
// The Markdown subset (see reference/editorial-style-guide.md):
//   # Title                       the book's title (first line only)
//   *Subtitle*                    a line in asterisks right after a # or ## heading
//   ## INTRODUCTION / ## I. …     a chapter (the introduction counts as one)
//   ### / #### / #####            section headings inside a chapter
//   **Term:** text                a term and its meaning (Classification, glossary…)
//   * item                        a list item (consecutive lines form one list)
//   > **Field Note:** text        a field note
//   — Name                        a signature
//   ---                           a chapter divider (⸻ in the original)
//   anything else                 a paragraph
// ─────────────────────────────────────────────────────────────

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

// Stable ids for chapters and headings: lower case, words joined by hyphens.
export const slug = (s) =>
  s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Chapter ids used everywhere (website anchors, EPUB file names, cross-link registry).
export const CHAPTER_IDS = ['introduction', 'the-low-way', 'the-static-oracle', 'the-drift', 'the-coven', 'the-altar', 'the-observatory', 'the-tarot-room', 'symbols-of-the-drift', 'language-of-the-drift', 'the-field-guide-is-never-finished'];

export function parseManuscript(md) {
  const lines = md.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '').split('\n');
  const book = { title: '', subtitle: '', attribution: '', chapters: [] };
  let ch = null;
  let list = null;
  let afterHeading = false;
  const push = (b) => { ch.blocks.push(b); };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { list = null; continue; }
    let m;
    if (!book.title && (m = line.match(/^# (.+)$/))) { book.title = m[1]; afterHeading = 'book'; continue; }
    if ((m = line.match(/^## (.+)$/))) {
      const heading = m[1];
      const rm = heading.match(/^(I|II|III|IV|V|VI|VII|VIII|IX|X)\. (.+)$/);
      ch = { heading, roman: rm ? rm[1] : null, number: rm ? ROMAN.indexOf(rm[1]) + 1 : 0, title: rm ? rm[2] : heading, subtitle: '', meta: [], blocks: [] };
      ch.id = CHAPTER_IDS[ch.number];
      book.chapters.push(ch);
      list = null; afterHeading = 'chapter';
      continue;
    }
    if (afterHeading && (m = line.match(/^\*([^*].*[^*])\*$/))) {
      if (afterHeading === 'book') book.subtitle = m[1]; else ch.subtitle = m[1];
      afterHeading = afterHeading === 'book' ? 'book-sub' : false;
      continue;
    }
    if (afterHeading === 'book-sub' && !ch) { book.attribution = line; afterHeading = false; continue; }
    afterHeading = false;
    if (line === '---') { list = null; if (ch) push({ type: 'divider' }); continue; }
    if (!ch) throw new Error(`text before the first chapter: "${line}"`);
    if ((m = line.match(/^(#{3,5}) (.+)$/))) { list = null; push({ type: 'h' + m[1].length, text: m[2], id: slug(m[2]) }); continue; }
    if ((m = line.match(/^> \*\*Field Note:\*\* (.+)$/))) { list = null; push({ type: 'note', label: 'Field Note:', text: m[1] }); continue; }
    if ((m = line.match(/^\* (.+)$/))) {
      if (!list) { list = { type: 'list', items: [] }; push(list); }
      list.items.push(m[1]);
      continue;
    }
    list = null;
    if ((m = line.match(/^\*\*([^*]+:)\*\* (.+)$/))) {
      const b = { type: 'term', term: m[1], text: m[2] };
      // Classification and Domain right after the subtitle describe the chapter itself.
      if (/^(Classification|Domain):$/.test(b.term) && !ch.blocks.length) { ch.meta.push(b); continue; }
      push(b); continue;
    }
    if (/^— /.test(line)) { push({ type: 'sig', text: line }); continue; }
    if (/[*#>]/.test(line[0])) throw new Error(`unrecognised Markdown: "${line}"`);
    push({ type: 'p', text: line });
  }
  // The final chapter's last section is the closing note (manuscript/conclusion.md).
  for (const c of book.chapters) {
    // Drop the trailing divider that separates one chapter from the next.
    while (c.blocks.length && c.blocks[c.blocks.length - 1].type === 'divider') c.blocks.pop();
    // Make heading ids unique within the book by prefixing the chapter id.
    for (const b of c.blocks) if (b.id) b.id = `${c.id}--${b.id}`;
  }
  if (book.chapters.length !== 11) throw new Error(`expected the introduction and ten chapters, found ${book.chapters.length}`);
  book.chapters.forEach((c, i) => { if (c.number !== i) throw new Error(`chapter ${c.heading} is out of order`); });
  return book;
}

// Every word of the prose in reading order, for word-for-word comparison.
// Formatting (Markdown markers, dividers, list bullets) is not prose.
export function bookText(book) {
  const out = [book.title, book.subtitle, book.attribution];
  for (const c of book.chapters) {
    out.push(c.heading, c.subtitle);
    for (const m of c.meta) out.push(m.term, m.text);
    for (const b of c.blocks) {
      if (b.type === 'list') out.push(...b.items);
      else if (b.type === 'term' || b.type === 'note') out.push(b.term || b.label, b.text);
      else if (b.text) out.push(b.text);
    }
  }
  return out.join('\n');
}

// Words for comparison: Unicode-normalised, split on whitespace.
// Nothing else is removed, so a changed comma or apostrophe counts as a difference.
export const words = (s) => s.normalize('NFKC').replace(/­/g, '').split(/\s+/).filter(Boolean);

// Compare two word lists. Returns [] when identical, otherwise a few readable differences.
export function compareWords(expected, actual, { allowExtra = () => false } = {}) {
  // Longest-common-subsequence diff on words (the book is ~4,000 words: fine).
  const a = expected, b = actual, n = a.length, m = b.length;
  if (n === m && a.every((w, i) => w === b[i])) return [];
  const W = m + 1;
  const dp = new Uint16Array((n + 1) * W);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i * W + j] = a[i] === b[j] ? dp[(i + 1) * W + j + 1] + 1 : Math.max(dp[(i + 1) * W + j], dp[i * W + j + 1]);
  const diffs = [];
  let i = 0, j = 0;
  const ctx = (arr, k) => arr.slice(Math.max(0, k - 6), k + 6).join(' ');
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { i++; j++; continue; }
    if (j < m && (i === n || dp[i * W + j + 1] >= dp[(i + 1) * W + j])) {
      if (!allowExtra(b[j], j, b)) diffs.push(`extra word "${b[j]}" near: …${ctx(b, j)}…`);
      j++;
    } else {
      diffs.push(`missing word "${a[i]}" near: …${ctx(a, i)}…`);
      i++;
    }
  }
  return diffs;
}

// The plain-text original (source/original-manuscript-*.txt) as words, without its ⸻ dividers.
// List bullets ("* ") in the plain text are formatting, not words.
export const originalWords = (txt) => words(txt.split('\n').filter((l) => l.trim() !== '⸻').map((l) => l.replace(/^\s*\* /, '')).join('\n'));
