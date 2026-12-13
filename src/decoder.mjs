// ─────────────────────────────────────────────────────────────
// THE DRIFT DECODER (/decoder/) and its Font Studio.
// The page is the interface only: the alphabet comes from alphabet/mapping.json through
// src/drift.mjs, the translating is done by public/js/drift-script.mjs, the page's
// behaviour lives in public/js/decoder.mjs, events in public/js/drift-analytics.mjs and
// the hidden messages in src/data/inscriptions.mjs. Styles: "The Drift Decoder" in site.css.
// ─────────────────────────────────────────────────────────────

import { statSync, readFileSync } from 'node:fs';
const FONT_V = JSON.parse(readFileSync(new URL('../font/source/fontinfo.json', import.meta.url), 'utf8')).version.split('.').slice(0, 2).join('.');
import { esc, url, abs, pageHero, ver } from './lib.mjs';
import { ALPHABET, CONFIRMED, PROVISIONAL, puaChar, script } from './drift.mjs';
import { archiveEntries, glyphsOf } from './inscriptions.mjs';

const FONT_DIR = '/downloads/drift-glyphs/';
export const FONT_FILES = {
  zip: { file: `Nola-Drift-Drift-Glyphs-Font-v${FONT_V}.zip`, label: 'Complete font package', note: 'OTF, TTF, WOFF2, WOFF, README, guides', event: 'drift_font_package_download', format: 'zip' },
  otf: { file: 'DriftGlyphs-Regular.otf', label: 'Drift Glyphs OTF', note: 'OpenType: Mac, Windows, design apps', event: 'drift_font_download', format: 'otf' },
  ttf: { file: 'DriftGlyphs-Regular.ttf', label: 'Drift Glyphs TTF', note: 'TrueType: Windows, Office, most apps', event: 'drift_font_download', format: 'ttf' },
  woff2: { file: 'DriftGlyphs-Regular.woff2', label: 'Drift Glyphs WOFF2', note: 'for websites only', event: 'drift_font_download', format: 'woff2' },
  guide: { file: 'Drift-Glyphs-Installation-Guide.pdf', label: 'Installation guide', note: 'PDF', event: 'drift_font_install_guide', format: 'pdf' },
  sheet: { file: 'Drift-Glyphs-Alphabet-Reference.pdf', label: 'Alphabet reference sheet', note: 'PDF, for printing', event: 'drift_font_specimen_download', format: 'pdf' },
  map: { file: 'Drift-Glyphs-Character-Map.csv', label: 'Character mapping', note: 'CSV: key, glyph, code point', event: 'drift_font_download', format: 'csv' },
};
const size = (f) => { try { const b = statSync(new URL('../public' + FONT_DIR + f, import.meta.url)).size; return b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`; } catch { throw new Error(`missing font download ${FONT_DIR}${f}: run npm run font`); } };

const g = (c, alt) => esc(puaChar(alt ? alt.pua : c.pua));
const kindLabel = { letter: 'Letters', number: 'Numbers', punctuation: 'Punctuation', ceremonial: 'Ceremonial marks' };
const SAMPLE = 'We are not here merely to survive the darkness.\nWe are here to discover what we can become within it.';

function archiveSection() {
  const groups = ['letter', 'number', 'punctuation', 'ceremonial'].map((k) => {
    const list = CONFIRMED.filter((c) => c.kind === k);
    return `<div class="abc-group"><h3 class="abc-h mono">${kindLabel[k]} <span>${list.length}</span></h3><ul class="abc-grid">${list.map((c) => `<li><button type="button" class="abc-key" data-char="${esc(c.id)}" aria-label="${esc(c.name)}"><span class="dg abc-g" aria-hidden="true">${g(c)}</span><span class="abc-l mono">${esc(c.latin ?? c.id.replace('dg-', ''))}</span></button></li>`).join('')}</ul></div>`;
  }).join('');
  return `<section class="dec-sec" id="alphabet" aria-labelledby="alphabet-h">
  <header class="dec-head"><p class="eyebrow mono">i · the alphabet archive</p><h2 id="alphabet-h">Every glyph, and what it carries</h2><p class="lede">${CONFIRMED.length} marks, drawn by hand and kept. Choose any of them; you do not need to know the rest first.</p></header>
  <div class="abc">
    <div class="abc-keys">${groups}</div>
    <aside class="abc-card manuscript" id="abc-card" aria-live="polite" tabindex="-1"><p class="abc-empty">Choose a glyph to read its page in the archive.</p></aside>
  </div>
</section>`;
}

function decoderSection() {
  const keys = CONFIRMED.flatMap((c) => [[c, null], ...c.alternates.map((a) => [c, a])]);
  return `<section class="dec-sec" id="decoder" aria-labelledby="decoder-h">
  <header class="dec-head"><p class="eyebrow mono">ii · the decoder</p><h2 id="decoder-h">Write it. Read it back.</h2><p class="lede">Ordinary words become glyphs as you type. Paste glyphs, or tap them in, to read them.</p></header>
  <div class="dc" data-mode="encode">
    <div class="dc-bar" role="group" aria-label="Direction">
      <button type="button" class="dc-dir" data-dir="encode" aria-pressed="true">English → glyphs</button>
      <button type="button" class="dc-dir" data-dir="decode" aria-pressed="false">Glyphs → English</button>
      <button type="button" class="dc-swap" id="dc-swap" aria-label="Swap: use the result as the new input">⇄ swap</button>
    </div>
    <div class="dc-panes">
      <div class="dc-pane">
        <label for="dc-in" class="mono dc-label" id="dc-in-label">your words</label>
        <textarea id="dc-in" class="dc-in" rows="4" spellcheck="false" autocomplete="off" autocapitalize="characters">THE DRIFT REMEMBERS</textarea>
        <div class="dc-pad" id="dc-pad" hidden><p class="mono dc-label">tap glyphs to write them</p><div class="dc-pad-keys">${keys.map(([c, a]) => `<button type="button" data-pua="${g(c, a)}" aria-label="${esc(c.name)}${a ? ', alternate form' : ''}"><span class="dg" aria-hidden="true">${g(c, a)}</span></button>`).join('')}<button type="button" data-pua=" " class="pad-wide" aria-label="space">space</button><button type="button" data-back class="pad-wide" aria-label="delete the last glyph">⌫</button></div></div>
        <div class="dc-acts"><button type="button" id="dc-clear">Clear</button></div>
      </div>
      <div class="dc-pane">
        <p class="mono dc-label" id="dc-out-label">in the Drift script</p>
        <output id="dc-out" class="dc-out manuscript" for="dc-in" aria-live="polite"></output>
        <p class="dc-note" id="dc-note"></p>
        <div class="dc-acts"><button type="button" id="dc-copy-g">Copy glyph message</button><button type="button" id="dc-copy-t">Copy translation</button><span class="dc-status mono" id="dc-status" role="status"></span></div>
      </div>
    </div>
    <p class="dc-help">The script has no capitals: everything reads back in capitals. Ceremonial marks are written <code>{open}</code> <code>{close}</code> <code>{seal}</code> <code>{pause}</code>. Anything the alphabet doesn’t hold is left as it is and marked, never swapped for a guess. Copied glyphs show as glyphs wherever the Drift Glyphs font is installed, and come back here to be read.</p>
  </div>
</section>`;
}

function labSection() {
  return `<section class="dec-sec" id="laboratory" aria-labelledby="lab-h">
  <header class="dec-head"><p class="eyebrow mono">iii · the message laboratory</p><h2 id="lab-h">Compose a secret</h2><p class="lede">Write something for someone. Shape it, then keep it as an image.</p></header>
  <div class="lab">
    <div class="lab-ctl">
      <label class="mono" for="lab-in">the message</label>
      <textarea id="lab-in" rows="3" spellcheck="false">Rest is not surrender.</textarea>
      <label class="lab-r"><span class="mono">glyph size</span><input type="range" id="lab-size" min="28" max="120" value="56"></label>
      <label class="lab-r"><span class="mono">spacing</span><input type="range" id="lab-gap" min="0" max="400" value="90"></label>
      <label class="lab-r"><span class="mono">line spacing</span><input type="range" id="lab-lead" min="100" max="220" value="135"></label>
      <fieldset class="lab-opts"><legend class="mono">presentation</legend>
        <label><input type="checkbox" id="lab-parch" checked> parchment</label>
        <label><input type="checkbox" id="lab-ms" checked> manuscript border</label>
        <label><input type="checkbox" id="lab-alt"> second hand (alternate forms)</label>
        <label><input type="checkbox" id="lab-sig" checked> “written in the Drift script”</label>
      </fieldset>
      <div class="lab-dl"><button type="button" class="btn" id="lab-png">Download PNG</button><button type="button" class="btn btn-ghost" id="lab-share" hidden>Share</button><button type="button" class="btn btn-ghost" id="lab-svg">Download SVG</button></div>
      <div class="lab-hold" id="lab-hold" hidden></div>
      <p class="dc-note" id="lab-note"></p>
    </div>
    <figure class="lab-stage"><div id="lab-view" class="lab-view" role="img" aria-label="Your message drawn in glyphs"></div><figcaption class="mono">what you see is what you download · the glyphs are her original shapes, untouched</figcaption></figure>
  </div>
</section>`;
}

function hiddenSection() {
  const list = archiveEntries();
  return `<section class="dec-sec" id="hidden" aria-labelledby="hidden-h">
  <header class="dec-head"><p class="eyebrow mono">iv · the hidden message archive</p><h2 id="hidden-h">Messages left in the Drift</h2><p class="lede">Some of these are written somewhere on this site. Some are kept only here. Read them yourself, or ask for the answer.</p></header>
  <ol class="hm">${list.map((m, i) => `<li class="hm-item manuscript" data-msg="${m.id}">
    <p class="hm-n mono">${String(i + 1).padStart(2, '0')}${m.hint ? ` · ${esc(m.hint)}` : ''}</p>
    <p class="dg hm-g" lang="x-drift">${esc(glyphsOf(m))}</p>
    <p class="hm-t" hidden></p>
    <div class="hm-acts"><button type="button" data-try>Decipher it yourself</button><button type="button" data-reveal>Reveal</button></div>
  </li>`).join('')}</ol>
</section>`;
}

function studioSection() {
  const dl = Object.entries(FONT_FILES).map(([k, f]) => `<li><a class="fs-dl${k === 'zip' ? ' is-main' : ''}" href="${url(FONT_DIR + f.file)}" download data-event="${f.event}" data-format="${f.format}" data-file="${k}"><span class="fs-dl-l">${esc(f.label)}</span><span class="mono">${esc(f.note)} · ${size(f.file)}</span></a></li>`).join('');
  const letters = CONFIRMED.filter((c) => c.kind === 'letter').map((c) => c.latin).join(' ');
  const map = CONFIRMED.map((c) => `<tr><td class="mono">${c.latin ? `<kbd>${esc(c.latin)}</kbd>${c.kind === 'letter' ? ` <kbd>${esc(c.latin.toLowerCase())}</kbd>` : ''}` : '—'}</td><td class="dg">${g(c)}</td><td class="mono">${esc(c.pua)}</td><td class="mono">${c.alternates.map((a) => `<span class="dg">${g(c, a)}</span> ${esc(a.pua)}`).join(' ') || '—'}</td><td>${esc(c.name)}</td></tr>`).join('');
  return `<section class="dec-sec" id="font-studio" aria-labelledby="fs-h">
  <header class="dec-head"><p class="eyebrow mono">v · the drift font studio</p><h2 id="fs-h">Drift Glyphs — Nola Drift</h2><p class="lede">A handwritten language preserved in ink, shadow, and memory. The written form of the Drift, created as an extension of The Low Way.</p></header>
  <div class="fs">
    <p class="fs-how">Drift Glyphs is a real typeface. Once it is installed, type on an ordinary keyboard and your letters appear as glyphs: <kbd>A</kbd> is the glyph for A, <kbd>7</kbd> the glyph for 7, and capitals and small letters look the same. The alternate forms live in the font’s first stylistic set (<em>ss01</em>), in apps that let you choose one.</p>
    <div class="fs-ctl">
      <label class="lab-r"><span class="mono">size</span><input type="range" id="fs-size" min="18" max="110" value="44"></label>
      <label class="lab-r"><span class="mono">letter spacing</span><input type="range" id="fs-track" min="-5" max="40" value="6"></label>
      <label class="lab-r"><span class="mono">line spacing</span><input type="range" id="fs-lead" min="100" max="220" value="150"></label>
      <div class="fs-tog" role="group" aria-label="Preview"><button type="button" data-fs="parchment" aria-pressed="true">parchment</button><button type="button" data-fs="dark" aria-pressed="false">dark</button><button type="button" data-fs="plain" aria-pressed="false">ordinary type</button><button type="button" data-fs="ss01" aria-pressed="false">second hand</button></div>
    </div>
    <textarea id="fs-text" class="fs-text dg is-parchment" rows="4" spellcheck="false" aria-label="Type to preview the font">${esc(SAMPLE)}</textarea>
    <div class="fs-spec manuscript"><p class="mono">the alphabet</p><p class="dg fs-spec-row">${esc(letters)}</p><p class="dg fs-spec-row">0 1 2 3 4 5 6 7 8 9 . , ? ! ' - : ; "</p></div>
    <div class="fs-para manuscript"><p class="mono">a sample paragraph · from the foundational declaration of The Low Way</p><p class="dg">${esc(SAMPLE.replace('\n', ' '))}</p><p class="fs-para-t">${esc(SAMPLE.replace('\n', ' '))}</p></div>
    <h3 class="fs-h3">Take it with you</h3>
    <ul class="fs-dls">${dl}</ul>
    <details class="fs-guide" id="install"><summary>How to install it</summary>
      <div class="fs-guide-b">
        <h4>Windows</h4><ol><li>Download the complete package and open the ZIP (right-click → Extract All).</li><li>Right-click <code>DriftGlyphs-Regular.ttf</code> (or the .otf) → <em>Install</em>, or <em>Install for all users</em>.</li><li>Close and reopen any app that was already open; it will find “Drift Glyphs” in its font list.</li></ol>
        <h4>Mac</h4><ol><li>Download the font and double-click <code>DriftGlyphs-Regular.otf</code>.</li><li>Font Book opens: choose <em>Install</em>.</li><li>Restart apps that were already open.</li></ol>
        <h4>iPhone and iPad</h4><p>iOS installs fonts only through an app that offers them (a font installer from the App Store, or an app with its own font import, such as some design and note apps). Once installed, the font appears only in apps that support custom fonts, not everywhere. If you just want to make glyph art, the <a href="#laboratory">Message Laboratory</a> above draws your words and saves them as an image; no install needed.</p>
        <h4>Android</h4><p>Android has no built-in way to add a system font. Apps with their own font import (many design apps) can use the TTF.</p>
        <h4>Websites</h4><p>WOFF2 is the file for the web. Put it beside your CSS and:</p>
        <pre><code>@font-face {
  font-family: "Drift Glyphs";
  src: url("DriftGlyphs-Regular.woff2") format("woff2");
  font-display: swap;
}
.drift { font-family: "Drift Glyphs"; }
.drift-second-hand { font-feature-settings: "ss01"; }</code></pre>
        <h4>Typing ceremonial marks and alternate forms directly</h4><p>Each has its own code point in the Private Use Area (see the table). On a Mac use <em>Character Viewer</em> (⌃⌘Space) → Unicode, on Windows type the code and press <kbd>Alt</kbd>+<kbd>X</kbd> in Word. Or copy them from the Decoder.</p>
      </div>
    </details>
    <details class="fs-guide"><summary>Which key gives which glyph</summary><div class="scroll"><table class="fs-map"><thead><tr><th>keys</th><th>glyph</th><th>code point</th><th>alternate (ss01)</th><th>name</th></tr></thead><tbody>${map}</tbody></table></div></details>
    <p class="dc-note">Version ${esc(ALPHABET.version)} · ${CONFIRMED.length} characters${PROVISIONAL.length ? ` · ${PROVISIONAL.length} still provisional and left out` : ', all approved by Nola Drift'}. Tested on macOS and Windows desktop apps and in Chrome, Safari and Firefox; see the README in the package for what each platform can and can’t do.</p>
  </div>
</section>`;
}

export function decoderPage() {
  return {
    path: '/decoder/',
    sources: ['src/decoder.mjs', 'alphabet', 'src/data/inscriptions.mjs'],
    title: 'The Drift Decoder',
    description: 'The written language of the Drift: Nola Drift’s hand-drawn alphabet. Read and write in Drift Glyphs, decipher the messages hidden around the site, compose your own, and download the font.',
    bodyClass: 'decoder-body',
    head: `<link rel="preload" href="${url('/fonts/drift-glyphs.woff2')}" as="font" type="font/woff2" crossorigin>`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'The Drift Decoder', applicationCategory: 'Reference', operatingSystem: 'Any', url: abs('/decoder/'), author: { '@type': 'Person', name: 'Nola Drift', url: abs('/artist/') }, isAccessibleForFree: true }],
    body: `${pageHero({ eyebrow: 'the written language of the drift', title: 'The Drift Decoder', mark: 'watcher', lede: 'An alphabet that has quietly lived beneath the surface of the Drift, drawn by hand, one glyph to a square. Learn it, write with it, and find what has been left for you.' })}
<nav class="dec-nav mono" aria-label="On this page"><a href="#alphabet">alphabet</a><a href="#decoder">decoder</a><a href="#laboratory">laboratory</a><a href="#hidden">hidden messages</a><a href="#font-studio">font studio</a><a href="${url('/the-low-way/')}#written-language">in the low way</a></nav>
<div class="decoder">
${archiveSection()}
${decoderSection()}
${labSection()}
${hiddenSection()}
${studioSection()}
</div>
<noscript><p class="dc-note" style="text-align:center">The Decoder needs JavaScript. The font downloads above work without it.</p></noscript>`,
    scripts: `<script type="module" src="${url('/js/decoder.mjs')}?v=${ver('/js/decoder.mjs')}"></script>`,
  };
}
