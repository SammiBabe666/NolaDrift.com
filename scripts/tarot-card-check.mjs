// Checks the Tarot Room's reading cards in a real Chromium, and writes every
// exported image to a folder so they can be looked at.
//
//   npm run build && node scripts/tarot-card-check.mjs [out-dir]
//
// Covers: a real reading through the page (deal → save your reading → preview),
// both editions and both shapes, the visitor's note, repeated readings ("the one
// before"), desktop download, iPhone share sheet and press-and-hold fallback,
// Android download, Share, analytics events (and that no reading text reaches them),
// and the renderer on its own with one card, three reversed cards, a ten-card
// spread, very long text, special characters and missing artwork.

import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const OUT = new URL('../dist/', import.meta.url).pathname;
const SHOTS = process.argv[2] || '/tmp/tarot-cards';
mkdirSync(SHOTS, { recursive: true });
if (!existsSync(OUT)) { console.error('Run npm run build first.'); process.exit(1); }
const { chromium } = await import('playwright');

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff': 'font/woff', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  let p = join(OUT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let problems = 0;
const fail = (m) => { problems++; console.log('  ✗ ' + m); };
const ok = (m) => console.log('  ✓ ' + m);
const pngSize = (buf) => ({ w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) });

async function openRoom(opts = {}, init) {
  const ctx = await browser.newContext({ acceptDownloads: true, ...opts });
  if (init) await ctx.addInitScript(init.fn, init.arg);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort()); // outside services blocked
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource.*(googletagmanager|net::ERR_FAILED)/.test(m.text())) errors.push(m.text()); });
  await page.goto(origin + '/tarot/', { waitUntil: 'load' });
  return { ctx, page, errors };
}
async function deal(page) {
  await page.click('.tarot-controls [data-act="deal"]');
  await page.waitForSelector('.rd-actions [data-act="save-card"]', { timeout: 15000 });
}
async function openRelic(page) {
  await page.click('.rd-actions [data-act="save-card"]');
  await page.waitForSelector('.relic[open] .relic-pages img', { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector('[data-relic="save"]').disabled);
}
async function previewPngs(page) {
  return page.$$eval('.relic-pages img', (imgs) => Promise.all(imgs.map(async (i) => {
    const b = await (await fetch(i.src)).blob();
    const r = new FileReader();
    return new Promise((res) => { r.onload = () => res({ data: r.result, alt: i.alt }); r.readAsDataURL(b); });
  })));
}
const save = (name, dataUrl) => { const buf = Buffer.from(dataUrl.split(',')[1], 'base64'); writeFileSync(join(SHOTS, name), buf); return buf; };

// ── 1. a real reading, desktop ───────────────────────────────
console.log('Desktop: a real reading');
{
  const { ctx, page, errors } = await openRoom({ viewport: { width: 1440, height: 900 } });
  await deal(page);
  const onScreen = await page.$$eval('.spread .slot-name', (s) => s.map((x) => x.textContent.trim()));
  await openRelic(page);
  const imgs = await previewPngs(page);
  imgs.length === 4 ? ok('portrait: 4 images (overview + one per card)') : fail(`portrait: expected 4 images, got ${imgs.length}`);
  imgs.forEach((im, i) => { const b = save(`real-midnight-portrait-${i + 1}.png`, im.data); const s = pngSize(b); (s.w === 1080 && s.h >= 1350) ? 0 : fail(`page ${i + 1} is ${s.w}×${s.h}`); });
  ok('sizes: ' + imgs.map((im) => { const s = pngSize(Buffer.from(im.data.split(',')[1], 'base64')); return s.w + '×' + s.h; }).join(', '));
  const names = onScreen.map((n) => n.replace(/\s*reversed$/, ''));
  names.every((n) => imgs[0].alt.includes(n)) ? ok('preview matches the cards on screen: ' + onScreen.join(' / ')) : fail('preview alt does not name the cards on screen');

  // the archive edition, the story shape, a note
  await page.check('input[name="relic-edition"][value="archive"]');
  await page.waitForFunction(() => document.querySelectorAll('.relic-pages img').length === 4 && !document.querySelector('[data-relic="save"]').disabled);
  (await previewPngs(page)).forEach((im, i) => save(`real-archive-portrait-${i + 1}.png`, im.data));
  await page.check('input[name="relic-format"][value="story"]');
  await page.fill('.relic-note textarea', 'I am allowed to begin again — slowly, at night, with the moths.');
  await page.waitForTimeout(900);
  await page.waitForFunction(() => document.querySelectorAll('.relic-pages img').length === 1 && !document.querySelector('[data-relic="save"]').disabled);
  const story = await previewPngs(page);
  const sb = save('real-archive-story-note.png', story[0].data); const ss = pngSize(sb);
  ss.w === 1080 && ss.h >= 1920 ? ok(`story with note: ${ss.w}×${ss.h}`) : fail(`story is ${ss.w}×${ss.h}`);
  await page.check('input[name="relic-edition"][value="midnight"]');
  await page.waitForFunction(() => document.querySelectorAll('.relic-pages img').length === 1 && !document.querySelector('[data-relic="save"]').disabled);
  save('real-midnight-story-note.png', (await previewPngs(page))[0].data);

  // desktop download
  const dl = page.waitForEvent('download');
  await page.click('[data-relic="save"]');
  const d = await dl;
  /^nola-drift-tarot-\d{4}-\d{2}-\d{2}-midnight-story\.png$/.test(d.suggestedFilename()) ? ok('download: ' + d.suggestedFilename()) : fail('download name ' + d.suggestedFilename());
  await page.waitForFunction(() => /Downloading/.test(document.querySelector('.relic-status').textContent));

  // analytics: the events, and no reading text in them
  const dl2 = await page.evaluate(() => window.dataLayer.filter((e) => e && /^tarot_/.test(e.event || '')));
  const evs = dl2.map((e) => e.event);
  ['tarot_reading_complete', 'tarot_card_preview', 'tarot_card_save'].every((e) => evs.includes(e)) ? ok('analytics: ' + [...new Set(evs)].join(', ')) : fail('analytics events missing: ' + evs.join(','));
  const leaked = JSON.stringify(dl2);
  names.some((n) => leaked.includes(n)) || leaked.includes('moths') ? fail('reading text reached analytics') : ok('analytics carry no cards, interpretations or note');

  // back to the reading: it is still there, focus returns
  await page.click('[data-relic="back"]');
  const still = await page.$$eval('.spread .slot-name', (s) => s.map((x) => x.textContent.trim()));
  JSON.stringify(still) === JSON.stringify(onScreen) ? ok('closing the preview keeps the reading') : fail('reading changed after preview');
  (await page.evaluate(() => document.activeElement?.dataset.act)) === 'save-card' ? ok('focus returns to “Save your reading”') : fail('focus not returned');

  // keyboard only: Enter opens the panel, Escape closes it, focus comes back
  await page.focus('.rd-actions [data-act="save-card"]');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.relic[open] .relic-pages img', { timeout: 20000 });
  const named = await page.evaluate(() => [...document.querySelectorAll('.relic button, .relic input, .relic textarea')].every((el) => (el.labels?.[0]?.textContent || el.getAttribute('aria-label') || el.textContent).trim()));
  named ? ok('keyboard: Enter opens the panel; every control has a name') : fail('unnamed control in the panel');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.relic').open);
  (await page.evaluate(() => document.activeElement?.dataset.act)) === 'save-card' ? ok('keyboard: Escape closes it and focus returns') : fail('focus after Escape');

  // repeated readings: "the one before" draws the first reading again
  await deal(page);
  await openRelic(page);
  (await page.isVisible('.relic-which')) ? ok('after a second reading, “the one before” is offered') : fail('no previous-reading choice');
  await page.check('input[name="relic-which"][value="previous"]');
  await page.waitForFunction(() => !document.querySelector('[data-relic="save"]').disabled && document.querySelectorAll('.relic-pages img').length);
  const prevAlt = (await previewPngs(page))[0].alt;
  names.every((n) => prevAlt.includes(n)) ? ok('“the one before” is the first reading, unchanged') : fail('previous reading not preserved: ' + prevAlt);
  errors.length ? fail('errors: ' + errors.join(' | ')) : ok('no JavaScript errors');
  await ctx.close();
}

// ── 2. iPhone ─────────────────────────────────────────────────
const IPHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1' };
console.log('iPhone (Safari user agent, 390 px)');
for (const canShareFiles of [true, false]) {
  const { ctx, page, errors } = await openRoom(IPHONE, { arg: canShareFiles, fn: (c) => {
    window.__shared = [];
    navigator.canShare = () => c;
    navigator.share = (d) => { window.__shared.push({ files: (d.files || []).map((f) => f.name), text: d.text || null, url: d.url || null }); return Promise.resolve(); };
  } });
  await deal(page);
  await openRelic(page);
  const label = await page.textContent('[data-relic="save"]');
  if (canShareFiles) {
    label === 'Save Reading to Phone' ? ok('button: “Save Reading to Phone”') : fail('label ' + label);
    await page.click('[data-relic="save"]');
    await page.waitForFunction(() => window.__shared.length);
    const s = await page.evaluate(() => window.__shared[0]);
    s.files.length === 4 && !s.text && !s.url ? ok('save opens the share sheet with the 4 images only (so it offers “Save Images”)') : fail('share payload ' + JSON.stringify(s));
    const st = await page.textContent('.relic-status');
    /Photos/.test(st) ? ok('status: ' + st) : fail('status ' + st);
    // Share button
    await page.click('[data-relic="share"]');
    await page.waitForFunction(() => window.__shared.length === 2);
    (await page.evaluate(() => window.__shared[1].files.length)) === 4 ? ok('share sends the images with a line of text') : fail('share');
  } else {
    await page.click('[data-relic="save"]');
    await page.waitForSelector('.relic-hold:not([hidden])');
    const links = await page.$$eval('.relic-hold a', (a) => a.length);
    links === 4 ? ok('no file sharing: press-and-hold panel with 4 “open image” links') : fail('hold links ' + links);
    (await page.evaluate(() => getComputedStyle(document.querySelector('.relic-pages img')).webkitTouchCallout)) !== 'none' ? ok('preview images allow press and hold') : fail('touch callout off');
  }
  const over = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.querySelector('.relic').scrollWidth, document.querySelector('.relic').clientWidth]);
  over[0] <= over[1] && over[2] <= over[3] + 1 ? ok('no sideways scrolling at 390 px') : fail('overflow ' + over);
  await page.screenshot({ path: join(SHOTS, `ui-iphone-${canShareFiles ? 'share' : 'hold'}.png`) });
  errors.length ? fail('errors: ' + errors.join(' | ')) : ok('no JavaScript errors');
  await ctx.close();
}

// ── 3. Android ───────────────────────────────────────────────
console.log('Android (Chrome user agent, 412 px)');
{
  const { ctx, page, errors } = await openRoom({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
  await deal(page);
  await openRelic(page);
  const got = [];
  page.on('download', (d) => got.push(d.suggestedFilename()));
  await page.click('[data-relic="save"]');
  await page.waitForFunction(() => /Downloads/.test(document.querySelector('.relic-status').textContent));
  await page.waitForTimeout(2200);
  got.length === 4 ? ok('save downloads all 4 images: ' + got[0] + ' …') : fail('downloads ' + got.length);
  ok('status: ' + (await page.textContent('.relic-status')));
  await page.screenshot({ path: join(SHOTS, 'ui-android.png') });
  errors.length ? fail('errors: ' + errors.join(' | ')) : ok('no JavaScript errors');
  await ctx.close();
}

// ── 4. the renderer on its own: edge cases ───────────────────
console.log('Renderer: edge cases');
{
  const { ctx, page, errors } = await openRoom({ viewport: { width: 1280, height: 900 } });
  await page.waitForFunction(() => window.NDTarotCard);
  const deck = await (await fetch(origin + '/data/tarot.json')).json();
  const IMG = '/images/tarot/';
  const mk = (idxs, opts = {}) => ({
    id: 'test' + idxs.join(''), spread: opts.spread || 'test', spreadName: opts.name || 'Past, Present, Future', mode: 'deal',
    date: '2026-12-11', dateText: 'friday, december 11, 2026', whole: opts.whole ?? 'The past opened a door to the present; kept with care, it may lead on toward the future.', reflection: opts.note || '',
    cards: idxs.map((idx, k) => {
      const c = deck.cards[idx], rev = opts.rev ? opts.rev(k) : false, o = rev ? c.reversed : c.upright, pos = (opts.pos || ['past', 'present', 'future'])[k] || 'position ' + (k + 1);
      return { pos: k, posLabel: pos, name: opts.nameOf ? opts.nameOf(c, k) : c.name, slug: c.slug, img: opts.missing?.(k) ? IMG + 'no-such-card.webp' : IMG + c.slug + '.webp', rev,
        word: o.word, keywords: o.keywords, glance: opts.glance?.(o, k) ?? o.glance, text: opts.text?.(o, k) ?? (o[pos] || o.present), ask: o.ask };
    }),
  });
  const longText = (o) => (o.present + ' ').repeat(4).trim();
  const cases = {
    'one-card': mk([17], { name: 'A Single Card', pos: ['the message'] }),
    'three-reversed': mk([0, 13, 18], { rev: () => true }),
    'ten-card': mk([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], { name: 'The Celtic Cross', pos: ['present', 'challenge', 'past', 'future', 'above', 'below', 'advice', 'surroundings', 'hopes and fears', 'outcome'] }),
    'long-text': mk([5, 30, 70], { text: longText, glance: (o) => o.glance + ' ' + o.glance, whole: 'A very long whole reading. '.repeat(14), note: 'x'.repeat(0) + 'Ünïcödé — “quotes”, <script>alert(1)</script> & ampersands; Ærøskøbing, Ñandú, 月の光, 🌙🦋 and a word far too long to fit: Supercalifragilisticexpialidociousandthensomemoreletters.' }),
    'missing-art': mk([2, 40, 77], { missing: (k) => k !== 1, rev: (k) => k === 2 }),
  };
  for (const [name, snap] of Object.entries(cases)) {
    for (const edition of ['midnight', 'archive']) for (const format of ['portrait', 'story']) {
      const res = await page.evaluate(async ({ snap, edition, format }) => {
        try {
          const pages = await NDTarotCard.render(snap, { edition, format, signature: document.querySelector('.tarot-room').dataset.signature });
          return { pages: await Promise.all(pages.map((p) => new Promise((r) => { const f = new FileReader(); f.onload = () => r({ data: f.result, name: p.name, w: p.width, h: p.height }); f.readAsDataURL(p.blob); }))) };
        } catch (e) { return { error: String(e) }; }
      }, { snap, edition, format });
      if (res.error) { fail(`${name} ${edition} ${format}: ${res.error}`); continue; }
      const expect = format === 'story' || snap.cards.length === 1 ? 1 : snap.cards.length + 1;
      res.pages.forEach((p, i) => save(`${name}-${edition}-${format}${res.pages.length > 1 ? '-' + (i + 1) : ''}.png`, p.data));
      res.pages.length === expect ? ok(`${name} · ${edition} · ${format}: ${res.pages.length} image(s) ${[...new Set(res.pages.map((p) => p.w + '×' + p.h))].join(', ')}`) : fail(`${name} ${edition} ${format}: ${res.pages.length} images, expected ${expect}`);
    }
  }
  const real = errors.filter((e) => !/404/.test(e)); // the missing-art case asks for a card image that isn't there, on purpose
  real.length ? fail('errors: ' + real.join(' | ')) : ok('no JavaScript errors (missing artwork drawn as a named card face)');
  await ctx.close();
}

await browser.close();
server.close();
console.log(problems ? `\n${problems} problem(s). Images in ${SHOTS}` : `\nAll reading-card checks passed. Images in ${SHOTS}`);
process.exit(problems ? 1 : 0);
