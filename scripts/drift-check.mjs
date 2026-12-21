// Checks the Drift Glyph Alphabet end to end:   npm run check:drift   (after npm run build)
// mapping → engine round trips, every inscription, the built pages and the Decoder's data.
import { readFileSync, existsSync } from 'node:fs';
import { ALPHABET, CONFIRMED, PROVISIONAL, script, puaChar, GLYPHS, NORTHERN } from '../src/drift.mjs';
import { scriptOf } from '../src/inscriptions.mjs';
import { inscriptions } from '../src/data/inscriptions.mjs';

const fails = []; let n = 0;
const ok = (cond, msg) => { n++; if (!cond) fails.push(msg); };
const dist = new URL('../dist/', import.meta.url).pathname;
const rt = (t, o) => script.decode(script.encode(t, o).glyphText).text;

// the mapping itself
const ids = new Set(), puas = new Set(), glyphs = new Map();
for (const c of ALPHABET.characters) {
  ok(!ids.has(c.id), `character id used twice: ${c.id}`); ids.add(c.id);
  for (const u of [c.pua, ...c.alternates.map((a) => a.pua)]) { ok(!puas.has(u), `code point used twice: ${u}`); puas.add(u); }
  for (const g of [c.glyph, ...c.alternates.map((a) => a.glyph)]) { ok(!glyphs.has(g), `glyph ${g} used for both ${glyphs.get(g)} and ${c.id}`); glyphs.set(g, c.id); ok(GLYPHS[g] && GLYPHS[g].d.length > 20, `glyph ${g} has no outline`); }
}
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
for (const L of letters) ok(CONFIRMED.some((c) => c.latin === L), `letter ${L} has no confirmed glyph`);
ok(PROVISIONAL.length === 0 || PROVISIONAL.every((c) => !script.supported.includes(c.latin ?? `{${c.id.slice(3)}}`)), 'a provisional mapping is usable by the engine');

// every character both ways, both cases, alone and repeated
for (const c of CONFIRMED) {
  const key = c.latin ?? `{${c.id.slice(3)}}`;
  ok(script.encode(key).glyphText === puaChar(c.pua), `${key} does not encode to ${c.pua}`);
  ok(rt(key) === key, `${key} does not survive a round trip`);
  if (c.kind === 'letter') ok(script.encode(key.toLowerCase()).glyphText === puaChar(c.pua), `${key.toLowerCase()} is not the same glyph as ${key}`);
  ok(rt(key + key + key) === key + key + key, `${key} repeated does not survive a round trip`);
  for (const a of c.alternates) ok(script.decode(puaChar(a.pua)).text === key, `alternate ${a.pua} does not read as ${key}`);
}
ok(rt(letters, { alternates: true }) === letters, 'alternate forms do not round-trip');

// sentences, spacing, line breaks, unsupported characters
const samples = ['THE DRIFT REMEMBERS', 'the drift remembers', 'Carry it differently.\nTend the ember.\n\nKeep walking!', '  two  spaces  ', '0123456789', `. , ? ! ' - : ; "`, '{open} the oracle {seal} {pause} {close}', 'aaaa bbbb zzzz 1111'];
const up = (s) => s.toUpperCase().replace(/\{(\w+)\}/g, (m) => m.toLowerCase());
for (const s of samples) ok(rt(s) === up(s), `round trip changed ${JSON.stringify(s)} → ${JSON.stringify(rt(s))}`);
const odd = script.encode('café & ünïcödé @ 😀');
ok(['é', '&', 'ü', 'ï', 'ö', '@', '😀'].every((ch) => odd.unsupported.includes(ch)), 'unsupported characters are not all reported');
ok(rt('café & 😀') === 'CAFé & 😀', 'unsupported characters are not left as written');
ok(rt('it’s “here” ‐ now') === `IT'S "HERE" - NOW`, 'typographic quotes and hyphen are not read as plain ones');
ok(script.decode('').unknown.length === 1, 'an unknown private-use glyph is not reported');

// inscriptions
const live = inscriptions.filter((m) => ['live', 'page'].includes(m.visibility));
const pageFile = (p) => dist + (p.endsWith('/') ? p + 'index.html' : p.replace(/^\//, ''));
for (const m of inscriptions) {
  const s = scriptOf(m);
  ok(s.decode(s.encode(m.message).glyphText).text === s.normalize(m.message), `inscription ${m.id} does not decode to its message`);
  ok(!(m.script === 'northern' ? /\{(?!start|line|cross|hang)/ : /\{(?!open|close|seal|pause)/).test(m.message), `inscription ${m.id} has an unknown {mark}`);
}
const msgs = inscriptions.map((m) => (m.script || '') + scriptOf(m).normalize(m.message));
ok(new Set(msgs).size === msgs.length, 'the same message is used twice');
if (existsSync(dist)) {
  for (const m of live) {
    const f = pageFile(m.page);
    const html = existsSync(f) ? readFileSync(f, 'utf8') : '';
    ok(html.includes(`data-inscription="${m.id}"`), `inscription ${m.id} is missing from ${m.page}`);
    ok(html.includes(`decoder/${m.script === 'northern' ? 'northern/' : ''}?read=${m.id}#decoder`), `inscription ${m.id} has no link to the decoder`);
    ok(!html.includes(m.message), `the English of ${m.id} appears on ${m.page}`);
    ok(html.includes('drift-glyphs.woff2') && html.includes('/js/inscriptions.mjs'), `${m.page} lacks the font preload or the inscription script`);
  }
  const reg = JSON.parse(readFileSync(dist + 'data/drift-inscriptions.json', 'utf8'));
  ok(reg.every((r) => !('message' in r)), 'the public registry contains English');
  ok(live.every((m) => reg.some((r) => r.id === m.id && scriptOf(m).decode(r.glyphs).text === scriptOf(m).normalize(m.message))), 'the public registry does not match the inscriptions');
  const data = JSON.parse(readFileSync(dist + 'data/drift-alphabet.json', 'utf8'));
  ok(data.characters.length === CONFIRMED.length && data.characters.every((c) => c.status === 'confirmed'), 'the Decoder data holds unconfirmed characters');
  const dec = readFileSync(dist + 'decoder/index.html', 'utf8');
  const FV = JSON.parse(readFileSync(new URL('../font/source/fontinfo.json', import.meta.url), 'utf8')).version.split('.').slice(0, 2).join('.');
  for (const f of [`Nola-Drift-Drift-Glyphs-Font-v${FV}.zip`, 'DriftGlyphs-Regular.otf', 'DriftGlyphs-Regular.ttf', 'DriftGlyphs-Regular.woff2', 'Drift-Glyphs-Installation-Guide.pdf', 'Drift-Glyphs-Alphabet-Reference.pdf', 'Drift-Glyphs-Character-Map.csv'])
    ok(dec.includes(f) && existsSync(dist + 'downloads/drift-glyphs/' + f), `download ${f} is not linked or not built`);
  const lw = readFileSync(dist + 'the-low-way/index.html', 'utf8');
  ok(lw.includes('id="written-language"') && lw.includes('href="#written-language"'), 'The Low Way lacks Part XVI or its contents entry');
  ok((lw.match(/class="wl-cell"/g) || []).length === ALPHABET.characters.length, 'The Low Way chart does not show every character');
}
// The Northern dialect: whole, apart from the first script, and built with everything it links to
{
  const N = NORTHERN, s = N.script, there = (t) => s.decode(s.encode(t).glyphText).text;
  const first = new Set(ALPHABET.characters.flatMap((c) => [c.pua, ...c.alternates.map((a) => a.pua)]));
  ok(new Set(N.alphabet.characters.map((c) => c.pua)).size === N.alphabet.characters.length, 'Northern: a code point is used twice');
  ok(N.confirmed.every((c) => !first.has(c.pua)), 'Northern: shares a code point with the first script');
  for (const ch of letters + `0123456789.,?!'-:;"`) ok(there(ch) === ch && there(ch.toLowerCase()) === ch, `Northern: ${ch} does not survive a round trip`);
  for (const c of N.confirmed) ok(N.glyphs[c.glyph]?.d.length > 20, `Northern: ${c.id} has no outline`);
  ok(new Set(N.confirmed.map((c) => N.glyphs[c.glyph].d)).size === N.confirmed.length, 'Northern: two characters share one shape');
  ok(script.decode(s.encode('A').glyphText).unknown.length === 1, 'the first decoder reads a Northern glyph as its own');
  if (existsSync(dist)) {
    const html = readFileSync(dist + 'decoder/northern/index.html', 'utf8');
    for (const m of html.matchAll(/href="(\/downloads\/northern-drift-glyphs\/[^"]+)"/g)) ok(existsSync(dist + m[1].slice(1)), `Northern: ${m[1]} not built`);
    ok((html.match(/\/downloads\/northern-drift-glyphs\//g) || []).length === 7, 'Northern: the seven downloads are not all linked');
    ok(html.includes('GTM-NVW5WT8J') && existsSync(dist + 'data/northern-alphabet.json') && existsSync(dist + 'fonts/northern-drift-glyphs.woff2'), 'Northern: tag manager, data or web font missing');
    ok(readFileSync(dist + 'decoder/index.html', 'utf8').includes('href="/decoder/northern/"'), 'the Decoder does not link to the Northern dialect');
  }
}
// The Parallel Manuscript: every passage paired with an identical glyph twin; every part present; every edition built
if (existsSync(dist)) {
  const { editions } = await import('../src/data/low-way-edition.mjs');
  const lw = readFileSync(dist + 'the-low-way/index.html', 'utf8');
  // read each twin with balanced <span> counting (twins hold inline spans of their own)
  const spanEnd = (h, from) => { let d = 0; const re = /<span\b[^>]*>|<\/span>/g; re.lastIndex = from; let m; while ((m = re.exec(h))) { d += m[0][1] === '/' ? -1 : 1; if (d === 0) return re.lastIndex; } return -1; };
  const pairs = [];
  for (const m of lw.matchAll(/data-pair="">\s*(?=<span class="pe">)/g)) {
    const a = m.index + m[0].length, b = spanEnd(lw, a), c = spanEnd(lw, b);
    pairs.push([lw.slice(a + '<span class="pe">'.length, b - 7), lw.slice(b + '<span class="pg" aria-hidden="true">'.length, c - 7), lw.slice(b, b + 40)]);
  }
  ok(pairs.length > 600, `only ${pairs.length} paired passages on The Low Way`);
  ok(pairs.every((p) => p[2].startsWith('<span class="pg" aria-hidden="true">')), 'a passage lacks its glyph twin');
  let diff = 0; for (const p of pairs) if (p[0].replace(/\sid="[^"]*"/g, '') !== p[1]) diff++;
  ok(diff === 0, `${diff} glyph passages differ from their English`);
  ok((lw.match(/data-pair=""/g) || []).length === pairs.length, 'a paired element has no English twin');
  const src = readFileSync(new URL('../src/content/the-low-way.html', import.meta.url), 'utf8') + readFileSync(new URL('../src/content/the-low-way-expansion.html', import.meta.url), 'utf8');
  for (const id of [...src.matchAll(/<(?:section|article)[^>]*\bid="([^"]+)"/g)].map((m) => m[1])) ok(lw.includes(`id="${id}"`), `part or chapter #${id} missing from the manuscript page`);
  ok(lw.includes('id="oath-sealed"') && lw.includes('seal-wordmark') && lw.includes('seal-sigil'), 'the sealed Oath, signature or sigil is missing');
  for (const e of Object.values(editions)) for (const f of [e.pdf, e.epub].filter(Boolean)) { ok(existsSync(dist + 'downloads/' + f), `edition file ${f} not built`); ok(lw.includes('downloads/' + f), `edition file ${f} not linked`); }
  ok(lw.includes('GTM-NVW5WT8J'), 'The Low Way lacks GTM-NVW5WT8J');
}
console.log(fails.length ? `drift: ${fails.length} of ${n} checks failed\n - ${fails.join('\n - ')}` : `drift: all ${n} checks pass (${CONFIRMED.length} characters, ${inscriptions.length} inscriptions, ${live.length} placed)`);
process.exit(fails.length ? 1 : 0);
