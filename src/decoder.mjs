// ─────────────────────────────────────────────────────────────
// THE DRIFT DECODER (/decoder/) and its Font Studio, and the same rooms again for the
// Northern dialect (/decoder/northern/). Each script is described once in SCRIPTS below.
// The page is the interface only: the alphabet comes from alphabet/mapping.json through
// src/drift.mjs, the translating is done by public/js/drift-script.mjs, the page's
// behaviour lives in public/js/decoder.mjs, events in public/js/drift-analytics.mjs and
// the hidden messages in src/data/inscriptions.mjs. Styles: "The Drift Decoder" in site.css.
// ─────────────────────────────────────────────────────────────

import { statSync, readFileSync } from 'node:fs';
const fontV = (dir) => JSON.parse(readFileSync(new URL(`../${dir}/source/fontinfo.json`, import.meta.url), 'utf8')).version.split('.').slice(0, 2).join('.');
import { esc, url, abs, pageHero, ver } from './lib.mjs';
import { DRIFT, NORTHERN, puaChar } from './drift.mjs';
import { archiveEntries, glyphsOf } from './inscriptions.mjs';

const fontFiles = ({ font, ps, doc, zip }) => ({
  zip: { file: zip, label: 'Complete font package', note: 'OTF, TTF, WOFF2, WOFF, README, guides', event: 'drift_font_package_download', format: 'zip' },
  otf: { file: `${ps}.otf`, label: `${font} OTF`, note: 'OpenType: Mac, Windows, design apps', event: 'drift_font_download', format: 'otf' },
  ttf: { file: `${ps}.ttf`, label: `${font} TTF`, note: 'TrueType: Windows, Office, most apps', event: 'drift_font_download', format: 'ttf' },
  woff2: { file: `${ps}.woff2`, label: `${font} WOFF2`, note: 'for websites only', event: 'drift_font_download', format: 'woff2' },
  guide: { file: `${doc}-Installation-Guide.pdf`, label: 'Installation guide', note: 'PDF', event: 'drift_font_install_guide', format: 'pdf' },
  sheet: { file: `${doc}-Alphabet-Reference.pdf`, label: 'Alphabet reference sheet', note: 'PDF, for printing', event: 'drift_font_specimen_download', format: 'pdf' },
  map: { file: `${doc}-Character-Map.csv`, label: 'Character mapping', note: 'CSV: key, glyph, code point', event: 'drift_font_download', format: 'csv' },
});
const size = (dir, f) => { try { const b = statSync(new URL('../public' + dir + f, import.meta.url)).size; return b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`; } catch { throw new Error(`missing font download ${dir}${f}: run npm run font (or font:northern)`); } };

const g = (c, alt) => esc(puaChar(alt ? alt.pua : c.pua));
const kindLabel = { letter: 'Letters', number: 'Numbers', punctuation: 'Punctuation', ceremonial: 'Ceremonial marks' };
const SAMPLE = 'We are not here merely to survive the darkness.\nWe are here to discover what we can become within it.';

function archiveSection(D) {
  const groups = ['letter', 'number', 'punctuation', 'ceremonial'].map((k) => {
    const list = D.confirmed.filter((c) => c.kind === k);
    return `<div class="abc-group"><h3 class="abc-h mono">${D.kindLabel?.[k] || kindLabel[k]} <span>${list.length}</span></h3><ul class="abc-grid">${list.map((c) => `<li><button type="button" class="abc-key" data-char="${esc(c.id)}" aria-label="${esc(c.name)}"><span class="dg abc-g" aria-hidden="true">${g(c)}</span><span class="abc-l mono">${esc(c.latin ?? c.id.slice(3))}</span></button></li>`).join('')}</ul></div>`;
  }).join('');
  return `<section class="dec-sec" id="alphabet" aria-labelledby="alphabet-h">
  <header class="dec-head"><p class="eyebrow mono">i · the alphabet archive</p><h2 id="alphabet-h">Every glyph, and what it carries</h2><p class="lede">${D.confirmed.length} ${D.t.archive} Choose any of them; you do not need to know the rest first.</p></header>
  <div class="abc">
    <div class="abc-keys">${groups}</div>
    <aside class="abc-card manuscript" id="abc-card" aria-live="polite" tabindex="-1"><p class="abc-empty">Choose a glyph to read its page in the archive.</p></aside>
  </div>
</section>`;
}

function decoderSection(D) {
  const keys = D.confirmed.flatMap((c) => [[c, null], ...c.alternates.map((a) => [c, a])]);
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
        <p class="mono dc-label" id="dc-out-label">${D.t.inScript}</p>
        <output id="dc-out" class="dc-out manuscript" for="dc-in" aria-live="polite"></output>
        <p class="dc-note" id="dc-note"></p>
        <div class="dc-acts"><button type="button" id="dc-copy-g">Copy glyph message</button><button type="button" id="dc-copy-t">Copy translation</button><span class="dc-status mono" id="dc-status" role="status"></span></div>
      </div>
    </div>
    <p class="dc-help">The script has no capitals: everything reads back in capitals. ${D.t.marks} are written ${D.confirmed.filter((c) => !c.latin).map((c) => `<code>{${c.id.slice(3)}}</code>`).join(' ')}. Anything the alphabet doesn’t hold is left as it is and marked, never swapped for a guess. Copied glyphs show as glyphs wherever the ${D.font} font is installed, and come back here to be read.</p>
  </div>
</section>`;
}

function labSection(D) {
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
${D.alts ? '        <label><input type="checkbox" id="lab-alt"> second hand (alternate forms)</label>\n' : ''}        <label><input type="checkbox" id="lab-sig" checked> “${D.t.signature}”</label>
      </fieldset>
      <div class="lab-dl"><button type="button" class="btn" id="lab-png">Download PNG</button><button type="button" class="btn btn-ghost" id="lab-share" hidden>Share</button><button type="button" class="btn btn-ghost" id="lab-svg">Download SVG</button></div>
      <div class="lab-hold" id="lab-hold" hidden></div>
      <p class="dc-note" id="lab-note"></p>
    </div>
    <figure class="lab-stage"><div id="lab-view" class="lab-view" role="img" aria-label="Your message drawn in glyphs"></div><figcaption class="mono">what you see is what you download · ${D.t.shapes}</figcaption></figure>
  </div>
</section>`;
}

function hiddenSection(D) {
  const list = archiveEntries(D.key);
  return `<section class="dec-sec" id="hidden" aria-labelledby="hidden-h">
  <header class="dec-head"><p class="eyebrow mono">iv · the hidden message archive</p><h2 id="hidden-h">${D.t.hiddenH}</h2><p class="lede">${D.t.hidden}</p></header>
  <ol class="hm">${list.map((m, i) => `<li class="hm-item manuscript" data-msg="${m.id}">
    <p class="hm-n mono">${String(i + 1).padStart(2, '0')}${m.hint ? ` · ${esc(m.hint)}` : ''}</p>
    <p class="dg hm-g" lang="x-drift">${esc(glyphsOf(m))}</p>
    <p class="hm-t" hidden></p>
    <div class="hm-acts"><button type="button" data-try>Decipher it yourself</button><button type="button" data-reveal>Reveal</button></div>
  </li>`).join('')}</ol>
</section>`;
}

function studioSection(D) {
  const dl = Object.entries(D.files).map(([k, f]) => `<li><a class="fs-dl${k === 'zip' ? ' is-main' : ''}" href="${url(D.dir + f.file)}" download data-event="${f.event}" data-format="${f.format}" data-file="${k}"><span class="fs-dl-l">${esc(f.label)}</span><span class="mono">${esc(f.note)} · ${size(D.dir, f.file)}</span></a></li>`).join('');
  const letters = D.confirmed.filter((c) => c.kind === 'letter').map((c) => c.latin).join(' ');
  const map = D.confirmed.map((c) => `<tr><td class="mono">${c.latin ? `<kbd>${esc(c.latin)}</kbd>${c.kind === 'letter' ? ` <kbd>${esc(c.latin.toLowerCase())}</kbd>` : ''}` : '—'}</td><td class="dg">${g(c)}</td><td class="mono">${esc(c.pua)}</td>${D.alts ? `<td class="mono">${c.alternates.map((a) => `<span class="dg">${g(c, a)}</span> ${esc(a.pua)}`).join(' ') || '—'}</td>` : ''}<td>${esc(c.name)}</td></tr>`).join('');
  return `<section class="dec-sec" id="font-studio" aria-labelledby="fs-h">
  <header class="dec-head"><p class="eyebrow mono">v · the drift font studio</p><h2 id="fs-h">${D.font} — Nola Drift</h2><p class="lede">${D.t.studio}</p></header>
  <div class="fs">
    <p class="fs-how">${D.font} is a real typeface. Once it is installed, type on an ordinary keyboard and your letters appear as glyphs: <kbd>A</kbd> is the glyph for A, <kbd>7</kbd> the glyph for 7, and capitals and small letters look the same.${D.alts ? ' The alternate forms live in the font’s first stylistic set (<em>ss01</em>), in apps that let you choose one.' : ' It has its own code points, so both Drift fonts can be installed side by side.'}</p>
    <div class="fs-ctl">
      <label class="lab-r"><span class="mono">size</span><input type="range" id="fs-size" min="18" max="110" value="44"></label>
      <label class="lab-r"><span class="mono">letter spacing</span><input type="range" id="fs-track" min="-5" max="40" value="6"></label>
      <label class="lab-r"><span class="mono">line spacing</span><input type="range" id="fs-lead" min="100" max="220" value="150"></label>
      <div class="fs-tog" role="group" aria-label="Preview"><button type="button" data-fs="parchment" aria-pressed="true">parchment</button><button type="button" data-fs="dark" aria-pressed="false">dark</button><button type="button" data-fs="plain" aria-pressed="false">ordinary type</button>${D.alts ? '<button type="button" data-fs="ss01" aria-pressed="false">second hand</button>' : ''}</div>
    </div>
    <textarea id="fs-text" class="fs-text dg is-parchment" rows="4" spellcheck="false" aria-label="Type to preview the font">${esc(SAMPLE)}</textarea>
    <div class="fs-spec manuscript"><p class="mono">the alphabet</p><p class="dg fs-spec-row">${esc(letters)}</p><p class="dg fs-spec-row">0 1 2 3 4 5 6 7 8 9 . , ? ! ' - : ; "</p></div>
    <div class="fs-para manuscript"><p class="mono">a sample paragraph · from the foundational declaration of The Low Way</p><p class="dg">${esc(SAMPLE.replace('\n', ' '))}</p><p class="fs-para-t">${esc(SAMPLE.replace('\n', ' '))}</p></div>
    <h3 class="fs-h3">Take it with you</h3>
    <ul class="fs-dls">${dl}</ul>
    <details class="fs-guide" id="install"><summary>How to install it</summary>
      <div class="fs-guide-b">
        <h4>Windows</h4><ol><li>Download the complete package and open the ZIP (right-click → Extract All).</li><li>Right-click <code>${D.ps}.ttf</code> (or the .otf) → <em>Install</em>, or <em>Install for all users</em>.</li><li>Close and reopen any app that was already open; it will find “${D.font}” in its font list.</li></ol>
        <h4>Mac</h4><ol><li>Download the font and double-click <code>${D.ps}.otf</code>.</li><li>Font Book opens: choose <em>Install</em>.</li><li>Restart apps that were already open.</li></ol>
        <h4>iPhone and iPad</h4><p>iOS installs fonts only through an app that offers them (a font installer from the App Store, or an app with its own font import, such as some design and note apps). Once installed, the font appears only in apps that support custom fonts, not everywhere. If you just want to make glyph art, the <a href="#laboratory">Message Laboratory</a> above draws your words and saves them as an image; no install needed.</p>
        <h4>Android</h4><p>Android has no built-in way to add a system font. Apps with their own font import (many design apps) can use the TTF.</p>
        <h4>Websites</h4><p>WOFF2 is the file for the web. Put it beside your CSS and:</p>
        <pre><code>@font-face {
  font-family: "${D.font}";
  src: url("${D.ps}.woff2") format("woff2");
  font-display: swap;
}
.${D.css} { font-family: "${D.font}"; }${D.alts ? '\n.drift-second-hand { font-feature-settings: "ss01"; }' : ''}</code></pre>
        <h4>Typing ${D.alts ? 'ceremonial marks and alternate forms' : 'the marks without a letter'} directly</h4><p>Each has its own code point in the Private Use Area (see the table). On a Mac use <em>Character Viewer</em> (⌃⌘Space) → Unicode, on Windows type the code and press <kbd>Alt</kbd>+<kbd>X</kbd> in Word. Or copy them from the Decoder.</p>
      </div>
    </details>
    <details class="fs-guide"><summary>Which key gives which glyph</summary><div class="scroll"><table class="fs-map"><thead><tr><th>keys</th><th>glyph</th><th>code point</th>${D.alts ? '<th>alternate (ss01)</th>' : ''}<th>name</th></tr></thead><tbody>${map}</tbody></table></div></details>
    <p class="dc-note">Version ${esc(D.alphabet.version)} · ${D.confirmed.length} characters${D.provisional.length ? ` · ${D.provisional.length} still provisional and left out` : D.t.approved}. ${D.t.tested}</p>
  </div>
</section>`;
}

const drift = { font: 'Drift Glyphs', ps: 'DriftGlyphs-Regular', doc: 'Drift-Glyphs', zip: `Nola-Drift-Drift-Glyphs-Font-v${fontV('font')}.zip` };
const northern = { font: 'Northern Drift Glyphs', ps: 'NorthernDriftGlyphs-Regular', doc: 'Northern-Drift-Glyphs', zip: `Nola-Drift-Northern-Drift-Glyphs-Font-v${fontV('font/northern')}.zip` };
const README = 'see the README in the package for what each platform can and can’t do.';

const SCRIPTS = [
  {
    ...DRIFT, ...drift, key: undefined, alts: true, css: 'drift', files: fontFiles(drift), dir: '/downloads/drift-glyphs/', web: '/fonts/drift-glyphs.woff2',
    path: '/decoder/', data: 'data/drift-alphabet.json', name: 'Drift Glyphs', note: 'the first script, from her ink page',
    sources: ['src/decoder.mjs', 'alphabet', 'src/data/inscriptions.mjs'],
    title: 'The Drift Decoder',
    description: 'The written language of the Drift: Nola Drift’s hand-drawn alphabet. Read and write in Drift Glyphs, decipher the messages hidden around the site, compose your own, and download the font.',
    lede: 'An alphabet that has quietly lived beneath the surface of the Drift, drawn by hand, one glyph to a square. Learn it, write with it, and find what has been left for you.',
    t: {
      archive: 'marks, drawn by hand and kept.', marks: 'Ceremonial marks', inScript: 'in the Drift script', signature: 'written in the Drift script', slug: 'drift',
      shapes: 'the glyphs are her original shapes, untouched',
      hiddenH: 'Messages left in the Drift', hidden: 'Some of these are written somewhere on this site. Some are kept only here. Read them yourself, or ask for the answer.',
      studio: 'A handwritten language preserved in ink, shadow, and memory. The written form of the Drift, created as an extension of The Low Way.',
      approved: ', all approved by Nola Drift', tested: `Tested on macOS and Windows desktop apps and in Chrome, Safari and Firefox; ${README}`,
    },
  },
  {
    ...NORTHERN, ...northern, key: 'northern', alts: false, css: 'northern', files: fontFiles(northern), dir: '/downloads/northern-drift-glyphs/', web: '/fonts/northern-drift-glyphs.woff2',
    path: '/decoder/northern/', data: 'data/northern-alphabet.json', name: 'The Northern dialect', note: 'the second script, from her marker',
    kindLabel: { ceremonial: 'Marks without a letter' },
    sources: ['src/decoder.mjs', 'alphabet/northern', 'src/data/inscriptions.mjs'],
    title: 'The Northern Dialect',
    description: 'The Northern Drift Glyph dialect: a second hand-written script by Nola Drift, tall and angular. Learn the alphabet, read and write in it, make images, and download the font.',
    lede: 'The Drift is written another way in the north: taller, sharper, and quick from the marker. Learn it, write with it, and read what has been kept in it.',
    t: {
      archive: 'marks, taken from lines she wrote by hand in marker.', marks: 'Marks without a letter', inScript: 'in the Northern dialect', signature: 'written in the Northern dialect', slug: 'northern-drift',
      shapes: 'the glyphs follow the strokes of her own hand',
      hiddenH: 'Messages kept in the north', hidden: 'Lines from The Low Way, written in the Northern dialect. Read them yourself, or ask for the answer.',
      studio: 'The Northern dialect as a typeface: tall, angular, and made from her own marker strokes.',
      approved: '', tested: `Tested in Chrome; ${README}`,
    },
  },
];

// The two scripts, side by side under the title: which one this page is, and the way to the other.
const dialectNav = (here) => `<nav class="dec-scripts" aria-label="The scripts of the Drift"><ul>${SCRIPTS.map((D) => `<li><a href="${url(D.path)}"${D === here ? ' aria-current="page"' : ''}><span class="ds-g ${D.key ? 'ds-north' : 'ds-first'}" aria-hidden="true">${esc(D.script.encode('DRIFT').glyphText)}</span><span class="ds-n">${esc(D.name)}</span><span class="mono">${esc(D.note)}</span></a></li>`).join('')}</ul></nav>`;

const page = (D) => ({
    path: D.path,
    sources: D.sources,
    title: D.title,
    description: D.description,
    bodyClass: `decoder-body${D.key ? ` ${D.key}-body` : ''}`,
    head: `<link rel="preload" href="${url(D.web)}" as="font" type="font/woff2" crossorigin>`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: D.title, applicationCategory: 'Reference', operatingSystem: 'Any', url: abs(D.path), author: { '@type': 'Person', name: 'Nola Drift', url: abs('/artist/') }, isAccessibleForFree: true }],
    body: `${pageHero({ eyebrow: 'the written language of the drift', title: D.title, mark: 'watcher', lede: D.lede })}
${dialectNav(D)}
<nav class="dec-nav mono" aria-label="On this page"><a href="#alphabet">alphabet</a><a href="#decoder">decoder</a><a href="#laboratory">laboratory</a><a href="#hidden">hidden messages</a><a href="#font-studio">font studio</a><a href="${url('/the-low-way/')}#written-language">in the low way</a></nav>
<div class="decoder" data-alphabet="${D.data}" data-in-script="${esc(D.t.inScript)}" data-signature="${esc(`${D.t.signature} · noladrift.com${D.path.replace(/\/$/, '')}`)}" data-slug="${D.t.slug}">
${archiveSection(D)}
${decoderSection(D)}
${labSection(D)}
${hiddenSection(D)}
${studioSection(D)}
</div>
<noscript><p class="dc-note" style="text-align:center">The Decoder needs JavaScript. The font downloads above work without it.</p></noscript>`,
    scripts: `<script type="module" src="${url('/js/decoder.mjs')}?v=${ver('/js/decoder.mjs')}"></script>`,
});
export const decoderPages = () => SCRIPTS.map(page);
