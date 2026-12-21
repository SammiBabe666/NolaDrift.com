// ─────────────────────────────────────────────────────────────
// The Drift Glyph Alphabet on the build side.
// Reads the one authoritative mapping (alphabet/mapping.json) and the traced glyphs
// (alphabet/glyphs/*.svg), runs them through the same engine the browser uses
// (public/js/drift-script.mjs), and draws glyphs as inline SVG for pages and the book.
// ─────────────────────────────────────────────────────────────

import { readFileSync } from 'node:fs';
import { createScript } from '../public/js/drift-script.mjs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

export const puaChar = (u) => String.fromCodePoint(parseInt(u.slice(2), 16));

// One script from its folder: the mapping, the outlines, the engine and the browser's data.
function loadScript(dir) {
  const alphabet = JSON.parse(read(`${dir}/mapping.json`));
  // Glyph outlines in font units: { advance, top, bottom, d } (y is stored as -height).
  const glyphs = Object.fromEntries(Object.keys(alphabet.glyphs).map((id) => {
    const s = read(`${dir}/glyphs/${id}.svg`);
    const n = (a) => Number(s.match(new RegExp(`data-${a}="(-?\\d+)"`))[1]);
    return [id, { advance: n('advance'), top: n('top'), bottom: n('bottom'), d: s.match(/ d="([^"]+)"/)[1] }];
  }));
  const confirmed = alphabet.characters.filter((c) => c.status === 'confirmed');
  return {
    alphabet, glyphs, confirmed,
    provisional: alphabet.characters.filter((c) => c.status !== 'confirmed'),
    script: createScript(alphabet),
    // The data the browser needs (characters, aliases, outlines, where each glyph comes from).
    browserData: () => ({
      name: alphabet.name, version: alphabet.version, aliases: alphabet.aliases,
      characters: confirmed.map(({ id, latin, name, kind, glyph, pua, alternates, status }) => ({ id, latin, name, kind, glyph, pua, alternates, status })),
      glyphs: Object.fromEntries(Object.entries(glyphs).map(([id, g]) => { const { row, col, pinkMarked, line } = alphabet.glyphs[id]; return [id, { ...g, row, col, pinkMarked, line }]; })), units: { em: 1000, ascender: 1250, descender: -300, space: 420 },
    }),
  };
}

// The first script (alphabet/) and the Northern dialect (alphabet/northern/).
export const DRIFT = loadScript('alphabet');
export const NORTHERN = loadScript('alphabet/northern');
export const { alphabet: ALPHABET, glyphs: GLYPHS, confirmed: CONFIRMED, provisional: PROVISIONAL, script, browserData } = DRIFT;

const glyphOfPua = new Map(CONFIRMED.flatMap((c) => [[puaChar(c.pua), c.glyph], ...c.alternates.map((a) => [puaChar(a.pua), a.glyph])]));

// One glyph as inline SVG, `h` CSS em tall (scaled from the 1300-unit line box).
export function glyphSvg(id, { h = 2, label = '', cls = 'dg-svg' } = {}) {
  const g = GLYPHS[id];
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="0 -1250 ${g.advance} 1550" style="height:${h}em;width:${(h * g.advance / 1550).toFixed(3)}em" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path d="${g.d}" fill="currentColor"/></svg>`;
}

// A line of text set in glyphs as one inline SVG (for the book, where web fonts can't be relied on).
export function lineSvg(text, { h = 2, label = '', cls = 'dg-line-svg', gap = 60 } = {}) {
  const { glyphText } = script.encode(text);
  let x = 0; const parts = [];
  for (const ch of glyphText) {
    if (ch === ' ' || ch === '\n') { x += 420; continue; }
    const id = glyphOfPua.get(ch);
    if (!id) continue;
    parts.push(`<path transform="translate(${x} 0)" d="${GLYPHS[id].d}"/>`);
    x += GLYPHS[id].advance + gap;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="0 -1250 ${Math.max(x, 1)} 1550" style="height:${h}em;width:${(h * x / 1550).toFixed(2)}em;max-width:100%" fill="currentColor" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${parts.join('')}</svg>`;
}
