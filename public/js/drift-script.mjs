// ─────────────────────────────────────────────────────────────
// The translation engine of the Drift Glyph Alphabet.
// One engine for the whole site: the build (Node) and the browser both import this file,
// and both feed it the same data, made from alphabet/mapping.json (the one authoritative
// mapping), or from alphabet/northern/mapping.json for the Northern dialect.
// Nothing here knows any letter by heart.
//
// How text becomes glyphs: every glyph has its own Private Use Area code point (U+E000…),
// so a message in glyphs is real text: it can be selected, copied, pasted and decoded,
// and the Drift Glyphs font draws it. Letters have no case. Ceremonial marks are written
// {open} {close} {seal} {pause} in ordinary text. Anything without a glyph is left exactly
// as it is and reported, never swapped for a look-alike.
// ─────────────────────────────────────────────────────────────

const cp = (u) => String.fromCodePoint(parseInt(u.slice(2), 16));

export function createScript(data) {
  const chars = data.characters.filter((c) => c.status === 'confirmed');
  const toGlyph = new Map();   // ordinary character or {token} -> PUA character (main form)
  const toAlt = new Map();     // ordinary character -> PUA of its first alternate form
  const fromGlyph = new Map(); // PUA character -> ordinary character or {token}
  const byPua = new Map();     // PUA character -> { char, glyph, alternate }
  for (const c of chars) {
    const key = c.latin ?? `{${c.id.replace(/^(dg|nd)-/, '')}}`;
    const main = cp(c.pua);
    toGlyph.set(key, main);
    fromGlyph.set(main, key);
    byPua.set(main, { char: c, glyph: c.glyph, alternate: false });
    c.alternates.forEach((a, i) => {
      const alt = cp(a.pua);
      if (i === 0) toAlt.set(key, alt);
      fromGlyph.set(alt, key);
      byPua.set(alt, { char: c, glyph: a.glyph, alternate: true });
    });
  }
  const aliases = new Map(Object.entries(data.aliases || {}).map(([u, ch]) => [cp(u), ch]));
  const tokens = [...toGlyph.keys()].filter((k) => k.startsWith('{'));

  // Ordinary text -> list of pieces: { kind: 'glyph' | 'space' | 'break' | 'unsupported', ... }
  function parse(text = '') {
    const out = [];
    const s = String(text).replace(/\r\n?/g, '\n');
    for (let i = 0; i < s.length; ) {
      if (s[i] === '{') {
        const t = tokens.find((k) => s.startsWith(k, i) || s.slice(i, i + k.length).toLowerCase() === k);
        if (t) { out.push({ kind: 'glyph', key: t }); i += t.length; continue; }
      }
      const ch = String.fromCodePoint(s.codePointAt(i));
      i += ch.length;
      if (ch === '\n') { out.push({ kind: 'break' }); continue; }
      if (ch === ' ' || ch === '\t' || ch === ' ') { out.push({ kind: 'space' }); continue; }
      const key = aliases.get(ch) ?? (/\p{L}/u.test(ch) ? ch.toUpperCase() : ch);
      if (toGlyph.has(key)) out.push({ kind: 'glyph', key });
      else if (fromGlyph.has(ch)) out.push({ kind: 'glyph', key: fromGlyph.get(ch), pua: ch }); // already a glyph
      else out.push({ kind: 'unsupported', ch });
    }
    return out;
  }

  // Ordinary text -> glyph text (PUA). `alternates`: use the second hand where a letter has one.
  function encode(text, { alternates = false } = {}) {
    const pieces = parse(text);
    const unsupported = [];
    const glyphText = pieces.map((p) => {
      if (p.kind === 'space') return ' ';
      if (p.kind === 'break') return '\n';
      if (p.kind === 'unsupported') { unsupported.push(p.ch); return p.ch; }
      return p.pua || (alternates && toAlt.get(p.key)) || toGlyph.get(p.key);
    }).join('');
    return { glyphText, pieces, unsupported: [...new Set(unsupported)], glyphCount: pieces.filter((p) => p.kind === 'glyph').length };
  }

  // Glyph text -> ordinary text (capitals, since the script has no case).
  function decode(glyphText = '') {
    const unknown = [];
    let text = '';
    for (const ch of String(glyphText).replace(/\r\n?/g, '\n')) {
      if (fromGlyph.has(ch)) text += fromGlyph.get(ch);
      else if (ch >= '' && ch <= '') { unknown.push(ch); text += '�'; }
      else text += ch;
    }
    return { text, unknown: [...new Set(unknown)] };
  }

  // The form a round trip should give back: capitals, typographic quotes made plain.
  const normalize = (text) => decode(encode(text).glyphText).text;

  return {
    encode, decode, normalize, parse,
    info: (puaChar) => byPua.get(puaChar) || null,
    glyphFor: (key) => toGlyph.get(key) || null,
    altFor: (key) => toAlt.get(key) || null,
    characters: chars,
    supported: [...toGlyph.keys()],
  };
}
