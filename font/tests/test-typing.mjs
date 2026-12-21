// Types with Drift Glyphs in a real browser:   node font/tests/test-typing.mjs   (--northern: the Northern dialect)
// For the OTF, TTF and WOFF2 in turn, key presses go into a text box set in the font, and
// every character's drawn width is measured against the width the font gives that glyph,
// which proves the font (not a fallback, not a missing-glyph box) drew it. Then long text,
// many lines, repeats and sizes from 9 to 160 px are typed and photographed.
// Writes font/tests/results-typing.json and font/specimens/typing-*.png.
// CHROME_PATH=/path/to/chrome uses a local Chrome instead of Playwright's.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';

const root = new URL('../..', import.meta.url).pathname;
const north = process.argv.includes('--northern'), abc = join(root, north ? 'alphabet/northern' : 'alphabet'), fdir = join(root, north ? 'font/northern' : 'font');
for (const d of ['tests', 'specimens']) mkdirSync(join(fdir, d), { recursive: true });
const info = JSON.parse(readFileSync(join(fdir, 'source/fontinfo.json'), 'utf8'));
const map = JSON.parse(readFileSync(join(abc, 'mapping.json'), 'utf8'));
const exp = join(fdir, 'exports', `v${info.version}`);
const chars = map.characters.filter((c) => c.status === 'confirmed');
const adv = Object.fromEntries(Object.keys(map.glyphs).map((g) => [g, +readFileSync(join(abc, 'glyphs', g + '.svg'), 'utf8').match(/data-advance="(\d+)"/)[1]]));
const keys = chars.filter((c) => c.latin).flatMap((c) => (c.kind === 'letter' ? [c.latin, c.latin.toLowerCase()] : [c.latin]).map((k) => [k, adv[c.glyph], c.id]));
const pua = chars.flatMap((c) => [[String.fromCodePoint(parseInt(c.pua.slice(2), 16)), adv[c.glyph], c.id], ...c.alternates.map((a) => [String.fromCodePoint(parseInt(a.pua.slice(2), 16)), adv[a.glyph], c.id + ' (alt)'])]);

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const results = { version: info.version, formats: {}, failures: [] };
const SIZE = 100;
for (const ext of ['otf', 'ttf', 'woff2']) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
  const font = readFileSync(join(exp, `${info.postScriptName}.${ext}`)).toString('base64');
  const mime = { otf: 'font/otf', ttf: 'font/ttf', woff2: 'font/woff2' }[ext];
  await page.setContent(`<!doctype html><style>@font-face{font-family:T;src:url(data:${mime};base64,${font})}
    body{margin:20px;background:#efe6d2;color:#19141f} textarea{font:${SIZE}px/1.6 T;width:1340px;height:300px;border:1px solid #999;background:#f6f0e2}
    #m{font:${SIZE}px T;white-space:pre;position:absolute;visibility:hidden} .s{font-family:T;white-space:pre-wrap;margin:0}</style>
    <textarea id="t" spellcheck="false"></textarea><span id="m"></span><div id="out"></div>`);
  await page.evaluate(() => document.fonts.load('100px T', 'A'));
  const r = { typed: 0, measured: 0, mismatches: [] };
  // real key presses, one character at a time
  await page.focus('#t');
  const typed = keys.map((k) => k[0]).join('');
  await page.keyboard.type(typed, { delay: 0 });
  const got = await page.$eval('#t', (e) => e.value);
  if (got !== typed) results.failures.push(`${ext}: typing produced ${JSON.stringify(got)} instead of the keys pressed`);
  r.typed = [...got].length;
  // widths: every keyboard character and every private-use glyph
  for (const [ch, a, id] of [...keys, ...pua]) {
    const w = await page.evaluate((c) => { const m = document.getElementById('m'); m.textContent = c; return m.getBoundingClientRect().width; }, ch);
    r.measured++;
    if (Math.abs(w - (a * SIZE) / 1000) > 0.6) r.mismatches.push(`${JSON.stringify(ch)} ${id}: drew ${w.toFixed(1)}px, font says ${((a * SIZE) / 1000).toFixed(1)}px`);
  }
  // spaces, line breaks, repeats, long sentences, sizes
  const long = 'THE DRIFT REMEMBERS. Carry it differently; tend the ember, keep walking!\nDarkness does not have to make you cruel.\n"Rest is not surrender," she wrote - 12 tenets, 3 cards, 0 regrets?\naaaa bbbb cccc   zzzz 1111 9999 ....';
  await page.fill('#t', ''); await page.focus('#t'); await page.keyboard.type(long.replace(/\n/g, ''), { delay: 0 });
  await page.fill('#t', long);
  await page.$eval('#out', (e, l) => { e.innerHTML = [9, 14, 24, 48, 96, 160].map((s) => `<p class="s" style="font-size:${s}px">${l.split('\n')[0]}</p>`).join(''); }, long);
  const lines = await page.$eval('#t', (e) => e.value.split('\n').length);
  if (lines !== 4) results.failures.push(`${ext}: line breaks lost`);
  await page.screenshot({ path: join(fdir, `specimens/typing-${ext}.png`), fullPage: true });
  if (r.mismatches.length) results.failures.push(...r.mismatches.map((m) => `${ext}: ${m}`));
  results.formats[ext] = { typedCharacters: r.typed, widthsChecked: r.measured, widthMismatches: r.mismatches.length };
  await page.close();
}
await browser.close();
writeFileSync(join(fdir, 'tests/results-typing.json'), JSON.stringify(results, null, 1));
console.log(results.failures.length ? `typing: ${results.failures.length} FAIL\n - ${results.failures.slice(0, 20).join('\n - ')}` : `typing: pass · ${Object.entries(results.formats).map(([k, v]) => `${k} ${v.typedCharacters} keys typed, ${v.widthsChecked} glyph widths exact`).join(' · ')}`);
process.exit(results.failures.length ? 1 : 0);
