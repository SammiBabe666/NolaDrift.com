// Browser checks for the built site: every page at a small phone, a standard phone
// and a laptop width, in a real Chromium.
//
//   npm run build && npm run check:browser
//
// Fails on: JavaScript errors, sideways scrolling (page wider than the screen),
// a page without exactly one h1, a first Tab stop with no visible focus outline,
// and failed requests for the site's own files. Requests to other sites are blocked,
// so the check also proves each page still works when an outside service is down.
//
// Needs Playwright's Chromium once: npx playwright install chromium
// (or set CHROME=/path/to/chrome to use an installed Chrome).

import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const OUT = new URL('../dist/', import.meta.url).pathname;
if (!existsSync(OUT)) { console.error('Run npm run build first.'); process.exit(1); }

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('Playwright is not installed: npm install'); process.exit(1); }

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain' };
const server = createServer((req, res) => {
  let p = join(OUT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const origin = `http://127.0.0.1:${server.address().port}`;

// Every built page, except the old Daily Drift addresses (they forward to another site).
const pages = [];
(function walk(d, rel) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p, rel + f + '/');
    else if (f === 'index.html') pages.push('/' + rel);
  }
})(OUT, '');
const FORWARDS = /^\/(daily|omen|experiment)\//;
const list = pages.filter((p) => !FORWARDS.test(p)).sort();

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const WIDTHS = [[320, 640], [390, 844], [1440, 900]];
let problems = 0;
const fail = (m) => { problems++; console.error('  ✗ ' + m); };

for (const [w, h] of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(origin) ? r.continue() : r.abort()));
  for (const path of list) {
    const page = await ctx.newPage();
    const errors = [];
    const failed = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    page.on('requestfailed', (r) => { if (r.url().startsWith(origin) && !/\.(mp3|mp4)$/.test(r.url())) failed.push(r.url().slice(origin.length)); });
    await page.goto(origin + path, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const info = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length }));
    await page.keyboard.press('Tab');
    const focus = await page.evaluate(() => {
      const a = document.activeElement;
      if (!a || a === document.body) return 'nothing';
      const s = getComputedStyle(a);
      return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 ? 'ok' : (s.boxShadow !== 'none' ? 'ok' : 'invisible');
    });
    const at = `${path} @${w}px`;
    if (errors.length) fail(`${at}: JavaScript error: ${errors[0]}`);
    if (failed.length) fail(`${at}: failed to load ${failed.join(', ')}`);
    if (info.over > 0) fail(`${at}: ${info.over}px wider than the screen`);
    if (info.h1 !== 1) fail(`${at}: ${info.h1} h1 elements`);
    if (focus !== 'ok') fail(`${at}: first Tab stop has ${focus === 'nothing' ? 'nothing to focus' : 'no visible focus'}`);
    if (path === '/') {
      // What's new sits below both doors and the moth, never on top of them, and every item is a working link.
      const wn = await page.evaluate(() => {
        const box = (s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && { top: r.top + scrollY, bottom: r.bottom + scrollY }; };
        const items = [...document.querySelectorAll('.whatsnew .wn-link')].map((a) => a.getAttribute('href'));
        return { items, strip: box('.whatsnew'), drift: box('.door-drift'), hub: box('.door-hub'), moth: box('.threshold-daily') };
      });
      if (wn.items.length !== 3) fail(`${at}: What's new shows ${wn.items.length} updates, not 3`);
      for (const k of ['drift', 'hub', 'moth']) if (!wn.strip || !wn[k] || wn[k].bottom > wn.strip.top + 1) fail(`${at}: What's new overlaps the ${k} entrance`);
    }
    await page.close();
  }
  await ctx.close();
}
await browser.close();
server.close();
console.log(`${list.length} pages × ${WIDTHS.length} widths checked in Chromium`);
console.log(problems ? `✗ ${problems} problem(s)` : '✓ no JavaScript errors, no sideways scrolling, one h1 each, visible focus');
process.exit(problems ? 1 : 0);
