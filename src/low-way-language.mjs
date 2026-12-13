// Part XVI of The Low Way: "The Written Language of the Drift".
// Words: src/content/the-low-way-written-language.html. The chart, the examples and the status
// line are made here from alphabet/mapping.json (through src/drift.mjs), so the Low Way page,
// its PDF and EPUB, the Decoder and the font always show the same alphabet.
// Glyphs are inline SVG (not the web font) so they print in the PDF and show in any EPUB reader.

import { readFileSync } from 'node:fs';
import { ALPHABET, CONFIRMED, PROVISIONAL, glyphSvg, lineSvg } from './drift.mjs';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kinds = [['letter', 'Letters'], ['number', 'Numbers'], ['punctuation', 'Punctuation'], ['ceremonial', 'Ceremonial marks']];

function chart() {
  const cell = (c) => `<li class="wl-cell"><span class="wl-g">${glyphSvg(c.glyph, { h: 2.6 })}</span><span class="wl-l">${esc(c.latin ?? c.name.replace(/^the /, ''))}</span><span class="wl-id">${esc(c.id)}</span><span class="wl-src">${esc(c.glyph)}</span>${c.alternates.length ? `<span class="wl-alt" title="second hand">${c.alternates.map((a) => glyphSvg(a.glyph, { h: 1.5 })).join('')}<span class="wl-src">${c.alternates.map((a) => esc(a.glyph)).join(' ')}</span></span>` : ''}</li>`;
  return `<figure class="wl-chart" aria-label="The Drift Glyph Alphabet: every character, its glyph, its character id, the glyph’s place on the original page, and its second hand where it has one">
${kinds.map(([k, title]) => `<h4 class="wl-ch">${title}</h4><ul class="wl-grid">${[...CONFIRMED, ...PROVISIONAL].filter((c) => c.kind === k).map(cell).join('')}</ul>`).join('\n')}
<figcaption>Each square: the glyph, its letter or name, its character id, and the glyph’s place on the original page: its row, then its place in the row. Smaller glyphs below are the second hand. One glyph serves both the capital and the small letter.</figcaption>
</figure>`;
}

function status() {
  const n = CONFIRMED.length, p = PROVISIONAL.length;
  return `<p class="wl-status"><span class="wl-badge">established</span> All ${n} characters in this edition are established mappings, approved by Nola Drift on ${esc(new Date(ALPHABET.approved + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }))}${p ? `. <span class="wl-badge is-prov">provisional</span> ${p} more are still provisional and are not used anywhere until they are approved: ${PROVISIONAL.map((c) => esc(c.id)).join(', ')}.` : '. There are no provisional mappings.'}</p>`;
}

const example = (text) => `<p class="wl-ex">${lineSvg(text, { h: 2.3, label: '' })}<span class="wl-ex-t">${esc(text)}</span></p>`;

export function writtenLanguageSection(base = '/') {
  return readFileSync(new URL('./content/the-low-way-written-language.html', import.meta.url), 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replaceAll('{{BASE}}', base)
    .replace('{{CHART}}', chart())
    .replace('{{STATUS}}', status())
    .replace(/\{\{EXAMPLE:([^}]+)\}\}/g, (m, t) => example(t));
}
