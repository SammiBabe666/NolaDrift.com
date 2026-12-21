// The Drift Decoder (/decoder/, and /decoder/northern/ for the Northern dialect; the page says
// which alphabet to load in data-alphabet on .decoder): the alphabet archive, the decoder, the message laboratory,
// the hidden message archive and the font studio. The alphabet comes from
// /data/drift-alphabet.json (made from alphabet/mapping.json at build), translating from
// drift-script.mjs, events from drift-analytics.mjs. Nothing a visitor types is ever sent.
import { createScript } from './drift-script.mjs';
import { track, trackOnce, lengthBand } from './drift-analytics.mjs';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const base = document.querySelector('link[rel=stylesheet]').getAttribute('href').replace(/css\/site\.css.*$/, '');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const room = $('.decoder').dataset; // which script this page is for
const token = (c) => `{${c.id.slice(3)}}`;
const cp = (u) => String.fromCodePoint(parseInt(u.slice(2), 16));

trackOnce('drift_decoder_view', { entry: new URLSearchParams(location.search).get('read') ? 'inscription-link' : document.referrer.includes(location.host) ? 'site' : 'outside' });

const [data, registry] = await Promise.all([
  fetch(base + room.alphabet).then((r) => r.json()),
  fetch(base + 'data/drift-inscriptions.json').then((r) => r.json()).catch(() => []),
]);
const S = createScript(data);
const byId = new Map(data.characters.map((c) => [c.id, c]));

// ── seen once: archive and studio views ─────────────────────
const once = (el, fn) => { if (!el || !('IntersectionObserver' in window)) return; const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { fn(); o.disconnect(); } }, { threshold: 0.25 }); o.observe(el); };
once($('#alphabet'), () => trackOnce('drift_alphabet_view'));
once($('#font-studio'), () => trackOnce('drift_font_studio_view'));

// ── i · the alphabet archive ────────────────────────────────
const examples = ['THE DRIFT REMEMBERS', 'CARRY IT DIFFERENTLY', 'TEND THE EMBER', 'PROTECT WHAT IS BECOMING', 'MAKE YOUR OWN NOISE', 'BECOME YOURSELF', 'KEEP WALKING', 'JOY IS AN ACT OF RESISTANCE', 'A QUIET HAZE', 'EXHALE SLOWLY', 'PART 1 OF 12', '3 CARDS, 7 NIGHTS', '0 TO 9: 4 5 6 8', 'REST IS NOT SURRENDER.', 'GRIEF CAN TEACH GRACE, CAN IT NOT?', 'KEEP WALKING!', "IT'S YOURS", 'HALF-LIT', 'ONE THING: BREATHE', 'LOW; SLOW', '"BECOME"'];
const exampleFor = (c) => c.latin ? examples.find((e) => e.includes(c.latin)) || c.latin : `${token(c)} THE DRIFT${S.supported.includes('{close}') ? ' {close}' : ''}`;
const reading = (c) => c.kind === 'letter' ? `No sound of its own has been established. Read it as the letter ${c.latin}.`
  : c.kind === 'number' ? `Read it as the number ${c.latin}.`
  : c.kind === 'punctuation' ? `Used where you would write ${c.latin === '"' ? 'a quotation mark' : `“${c.latin}”`}.`
  : `A ${S.supported.includes('{close}') ? 'ceremonial mark' : 'mark'} with no letter. Write ${token(c)} to place it. What it means is still being shaped.`;
function showChar(id, focus) {
  const c = byId.get(id); if (!c) return;
  const g = data.glyphs[c.glyph];
  const ex = exampleFor(c);
  $('#abc-card').innerHTML = `<p class="dg abc-big" aria-hidden="true">${cp(c.pua)}</p>
  <h3 class="abc-name">${esc(c.latin ? (c.kind === 'letter' ? `${c.latin} · ${c.latin.toLowerCase()}` : c.latin) : c.name)}</h3>
  <dl class="abc-dl">
    <dt>name</dt><dd>${esc(c.name)}</dd>
    <dt>character id</dt><dd class="mono">${esc(c.id)}</dd>
    <dt>code point</dt><dd class="mono">${esc(c.pua)}</dd>
    ${g.row ? `<dt>from the page</dt><dd><span class="mono">${esc(c.glyph)}</span> · row ${g.row}, glyph ${g.col}${g.pinkMarked ? ' · one she marked in pink' : ''}</dd>` : `<dt>drawn from</dt><dd>${g.line ? `line ${g.line} of her writing` : 'the dots and ticks of her writing'}</dd>`}
    <dt>reading</dt><dd>${esc(reading(c))}</dd>
    ${c.alternates.length ? `<dt>second hand</dt><dd><span class="dg abc-alt" aria-hidden="true">${c.alternates.map((a) => cp(a.pua)).join(' ')}</span> <span class="mono">${c.alternates.map((a) => esc(a.glyph)).join(', ')}</span></dd>` : ''}
    <dt>in use</dt><dd><span class="dg abc-ex" aria-hidden="true">${esc(S.encode(ex).glyphText)}</span><span class="abc-ex-t">${esc(ex)}</span></dd>
  </dl>
  <button type="button" class="abc-write" data-write="${esc(c.latin ?? token(c))}">Write with it in the decoder ↓</button>`;
  $$('.abc-key').forEach((b) => b.setAttribute('aria-pressed', b.dataset.char === id));
  if (focus && matchMedia('(max-width: 52rem)').matches) $('#abc-card').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  track('drift_glyph_select', { character_id: c.id, glyph_id: c.glyph, character_kind: c.kind });
}
$('.abc-keys').addEventListener('click', (e) => { const b = e.target.closest('.abc-key'); if (b) showChar(b.dataset.char, true); });
$('#abc-card').addEventListener('click', (e) => { const b = e.target.closest('[data-write]'); if (!b) return; setMode('encode'); input.value = (input.value ? input.value + ' ' : '') + b.dataset.write; run('typed'); $('#decoder').scrollIntoView({ behavior: 'smooth' }); });

// ── ii · the decoder ────────────────────────────────────────
const input = $('#dc-in'), out = $('#dc-out'), note = $('#dc-note'), status = $('#dc-status');
let mode = 'encode', lastGlyphs = '', lastText = '', how = 'typed', idle, lastTracked = '';
function setMode(m) {
  mode = m; $('.dc').dataset.mode = m;
  $$('.dc-dir').forEach((b) => b.setAttribute('aria-pressed', b.dataset.dir === m));
  $('#dc-pad').hidden = m !== 'decode';
  input.classList.toggle('dg', m === 'decode');
  $('#dc-in-label').textContent = m === 'encode' ? 'your words' : 'glyphs (paste them, or tap below)';
  $('#dc-out-label').textContent = m === 'encode' ? room.inScript : 'in English';
  out.classList.toggle('dg', m === 'encode');
  input.setAttribute('autocapitalize', m === 'encode' ? 'characters' : 'off');
}
function run(method) {
  how = method || how;
  const v = input.value;
  if (mode === 'encode') {
    const r = S.encode(v);
    lastGlyphs = r.glyphText; lastText = S.decode(r.glyphText).text;
    out.textContent = r.glyphText;
    note.textContent = r.unsupported.length ? `No glyph for ${r.unsupported.map((c) => `“${c}”`).join(' ')}: left as written.` : '';
  } else {
    const r = S.decode(v);
    lastGlyphs = S.encode(v).glyphText; lastText = r.text;
    out.textContent = r.text;
    note.textContent = r.unknown.length ? `${r.unknown.length} mark${r.unknown.length > 1 ? 's' : ''} not in the alphabet, shown as �.` : '';
  }
  clearTimeout(idle);
  idle = setTimeout(() => {
    const key = mode + '|' + v;
    if (!v.trim() || key === lastTracked) return;
    lastTracked = key;
    const r = mode === 'encode' ? S.encode(v) : null;
    track(mode === 'encode' ? 'drift_encode' : 'drift_decode', { input_method: how, length_band: lengthBand([...v].length), ...(r ? { unsupported_count: r.unsupported.length } : { unknown_count: S.decode(v).unknown.length }) });
  }, 1500);
}
input.addEventListener('input', (e) => run(e.inputType === 'insertFromPaste' ? 'pasted' : 'typed'));
$$('.dc-dir').forEach((b) => b.addEventListener('click', () => { if (b.dataset.dir !== mode) { setMode(b.dataset.dir); input.value = ''; run('typed'); input.focus(); } }));
$('#dc-swap').addEventListener('click', () => { const next = mode === 'encode' ? 'decode' : 'encode'; const v = mode === 'encode' ? lastGlyphs : lastText; setMode(next); input.value = v; run('swap'); });
$('#dc-clear').addEventListener('click', () => { input.value = ''; run('typed'); input.focus(); });
$('#dc-pad').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.hasAttribute('data-back')) input.value = [...input.value].slice(0, -1).join('');
  else input.value += b.dataset.pua;
  run('glyph-pad');
});
async function copy(text, type, source) {
  if (!text) return;
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch { /* fall back below */ }
  if (!ok) { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); }
  status.textContent = ok ? (type === 'glyphs' ? 'Glyphs copied.' : 'Translation copied.') : 'Your browser blocked copying: select the text and copy it.';
  if (ok) track('drift_message_copy', { copy_type: type, copy_source: source });
}
$('#dc-copy-g').addEventListener('click', () => copy(lastGlyphs, 'glyphs', 'decoder'));
$('#dc-copy-t').addEventListener('click', () => copy(lastText, 'translation', 'decoder'));

// Arriving from an inscription: /decoder/?read=ID puts its glyphs in, ready to read.
const readId = new URLSearchParams(location.search).get('read');
const fromInscription = readId && registry.find((m) => m.id === readId);
if (fromInscription) { setMode('decode'); input.value = fromInscription.glyphs; run('inscription-link'); status.textContent = 'An inscription you found, ready to read.'; }
else { setMode('encode'); run('typed'); lastTracked = 'encode|' + input.value; }

// ── iii · the message laboratory ────────────────────────────
const lab = { in: $('#lab-in'), size: $('#lab-size'), gap: $('#lab-gap'), lead: $('#lab-lead'), parch: $('#lab-parch'), ms: $('#lab-ms'), alt: $('#lab-alt'), sig: $('#lab-sig') };
const glyphOf = new Map(data.characters.flatMap((c) => [[cp(c.pua), c.glyph], ...c.alternates.map((a) => [cp(a.pua), a.glyph])]));
function composeSvg() {
  const { glyphText, unsupported } = S.encode(lab.in.value, { alternates: !!lab.alt?.checked });
  const gap = +lab.gap.value, space = data.units.space + gap, maxW = 9000;
  // lay out words into lines (units), wrapping long lines
  const lines = [];
  for (const para of glyphText.split('\n')) {
    let line = [], w = 0;
    for (const word of para.split(' ')) {
      const ids = [...word].map((ch) => glyphOf.get(ch)).filter(Boolean);
      const ww = ids.reduce((s, id) => s + data.glyphs[id].advance + gap, 0) - (ids.length ? gap : 0);
      if (line.length && w + space + ww > maxW) { lines.push(line); line = []; w = 0; }
      if (line.length) w += space;
      line.push({ ids, x: w }); w += ww;
    }
    lines.push(line);
  }
  const ink = lab.parch.checked ? '#19141f' : '#e6e0ee', ground = lab.parch.checked ? '#e7dcc3' : '#0c0a10';
  const lead = 1000 * (+lab.lead.value) / 100;
  let y = 0, maxX = 1000; const paths = [];
  lines.forEach((line, i) => {
    const ids = line.flatMap((w) => w.ids);
    const top = Math.max(700, ...ids.map((id) => data.glyphs[id].top)), bot = Math.max(0, ...ids.map((id) => -data.glyphs[id].bottom));
    y += i === 0 ? top : Math.max(lead, top + 120);
    for (const w of line) { let x = w.x; for (const id of w.ids) { paths.push(`<path transform="translate(${x} ${y})" d="${data.glyphs[id].d}"/>`); x += data.glyphs[id].advance + gap; } maxX = Math.max(maxX, x); }
    y += 0; lines[i].bottom = y + bot;
  });
  const contentH = (lines.at(-1)?.bottom ?? 1000);
  const pad = lab.ms.checked ? 900 : 500, sigH = lab.sig.checked ? 600 : 0;
  const W = Math.round(maxX + pad * 2), H = Math.round(contentH + pad * 2 + sigH);
  const scale = (+lab.size.value) / 1000;
  const border = lab.ms.checked ? `<rect x="180" y="180" width="${W - 360}" height="${H - 360}" fill="none" stroke="${lab.parch.checked ? '#7a2a5a' : '#c8589a'}" stroke-width="16" opacity=".55"/><rect x="260" y="260" width="${W - 520}" height="${H - 520}" fill="none" stroke="${ink}" stroke-width="6" opacity=".35"/>` : '';
  const sig = lab.sig.checked ? `<text x="${W / 2}" y="${H - pad + 140}" text-anchor="middle" font-family="IM Fell English, Georgia, serif" font-style="italic" font-size="190" fill="${ink}" opacity=".55">${esc(room.signature)}</text>` : '';
  const texture = lab.parch.checked ? `<filter id="p"><feTurbulence type="fractalNoise" baseFrequency=".0035" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .33  0 0 0 0 .2  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter><rect width="${W}" height="${H}" filter="url(#p)" fill="#fff"/>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${Math.round(W * scale)}" height="${Math.round(H * scale)}"><rect width="${W}" height="${H}" fill="${ground}"/>${texture}${border}<g fill="${ink}" transform="translate(${pad} ${pad})">${paths.join('')}</g>${sig}</svg>`;
  return { svg, W, H, scale, unsupported, count: paths.length };
}
let current;
function drawLab() {
  current = composeSvg();
  $('#lab-view').innerHTML = current.svg;
  $('#lab-note').textContent = current.unsupported.length ? `No glyph for ${current.unsupported.map((c) => `“${c}”`).join(' ')}: left out of the image.` : '';
}
Object.values(lab).filter(Boolean).forEach((el) => el.addEventListener('input', drawLab));
const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
const labParams = () => ({ glyph_count_band: lengthBand(current.count), parchment: lab.parch.checked, manuscript: lab.ms.checked, alternates: !!lab.alt?.checked });
$('#lab-svg').addEventListener('click', () => { drawLab(); save(new Blob([current.svg], { type: 'image/svg+xml' }), room.slug + '-message.svg'); track('drift_svg_download', labParams()); });
// Saving the image where each device keeps pictures:
//   iPhone / iPad — the share sheet with the image only, so it offers "Save Image" (to Photos);
//                   without file sharing, the image is shown to press and hold ("Save to Photos").
//   Android       — downloaded (it lands in Downloads and shows in the Photos / Gallery app);
//                   "Share" opens the share sheet.
//   Desktop       — downloaded.
// The PNG is made ahead of the tap (a moment after each change), because phones only allow the
// share sheet straight from a tap.
const ua = navigator.userAgent || '';
const device = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/i.test(ua) ? 'android' : 'desktop';
const pngBtn = $('#lab-png'), shareBtn = $('#lab-share'), hold = $('#lab-hold');
if (device !== 'desktop') pngBtn.textContent = device === 'ios' ? 'Save to Photos' : 'Save to phone';
let png = null, pngFor = '', pngTimer, holdUrl;
function makePng() {
  const svg = current.svg, key = svg + current.scale;
  if (png && pngFor === key) return Promise.resolve(png);
  return new Promise((resolve, reject) => {
    const img = new Image(), px = Math.min(3600, Math.max(1200, Math.round(current.W * current.scale * 2)));
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * current.H / current.W);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((bl) => { if (!bl) return reject(new Error('no image')); png = new File([bl], room.slug + '-message.png', { type: 'image/png' }); pngFor = key; resolve(png); }, 'image/png');
    };
    img.onerror = () => reject(new Error('no image'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
const prepare = () => { clearTimeout(pngTimer); png = null; pngTimer = setTimeout(() => makePng().catch(() => {}), 350); };
Object.values(lab).filter(Boolean).forEach((el) => el.addEventListener('input', prepare));
const canShareFile = (f) => { try { return !!(f && navigator.share && navigator.canShare && navigator.canShare({ files: [f] })); } catch { return false; } };
function holdToSave(f) {
  if (holdUrl) URL.revokeObjectURL(holdUrl);
  holdUrl = URL.createObjectURL(f);
  hold.innerHTML = `<p>Press and hold the picture, then tap <b>${device === 'ios' ? '“Save to Photos”' : '“Download image”'}</b>.</p><img src="${holdUrl}" alt="Your message ${esc(room.inScript)}, ready to save"><p><a href="${holdUrl}" target="_blank" rel="noopener">Open the picture on its own</a></p>`;
  hold.hidden = false;
  hold.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  track('drift_image_download', { ...labParams(), save_method: 'hold-to-save', device });
}
function fail() { $('#lab-note').textContent = 'This browser could not make the image; try the SVG.'; }
pngBtn.addEventListener('click', () => {
  hold.hidden = true;
  const go = (f) => {
    if (device === 'ios') {
      if (canShareFile(f)) return navigator.share({ files: [f] }).then(() => { $('#lab-note').textContent = 'Saved or shared. In the sheet, “Save Image” puts it in Photos.'; track('drift_image_download', { ...labParams(), save_method: 'share-sheet', device }); }, (e) => { if (e && e.name !== 'AbortError') holdToSave(f); });
      return holdToSave(f);
    }
    save(f, room.slug + '-message.png');
    if (device === 'android') $('#lab-note').textContent = 'Saved to your Downloads; it shows in your Photos or Gallery app. Or use Share to send it somewhere.';
    track('drift_image_download', { ...labParams(), save_method: 'download', device });
  };
  // ready already: use it inside the tap; otherwise make it first
  if (png && pngFor === current.svg + current.scale) go(png);
  else makePng().then(go, fail);
});
if (navigator.share && device !== 'desktop') {
  shareBtn.hidden = false;
  shareBtn.addEventListener('click', () => {
    const go = (f) => (canShareFile(f) ? navigator.share({ files: [f], title: `A message ${room.inScript}` }) : navigator.share({ title: 'The Drift Decoder', url: location.origin + location.pathname + '#laboratory' }))
      .then(() => track('drift_image_download', { ...labParams(), save_method: 'share', device }), () => {});
    if (png && pngFor === current.svg + current.scale) go(png); else makePng().then(go, fail);
  });
}
drawLab();
prepare();

// ── iv · the hidden message archive ─────────────────────────
$('.hm').addEventListener('click', (e) => {
  const b = e.target.closest('button'), li = e.target.closest('[data-msg]'); if (!b || !li) return;
  const glyphs = $('.hm-g', li).textContent;
  if (b.hasAttribute('data-reveal')) {
    const t = $('.hm-t', li); t.textContent = S.decode(glyphs).text; t.hidden = false; b.remove();
    track('drift_archive_open', { message_id: li.dataset.msg, interaction_type: 'reveal' });
  } else if (b.hasAttribute('data-try')) {
    if (!$('.hm-try', li)) $('.hm-acts', li).insertAdjacentHTML('beforebegin', `<form class="hm-try"><label class="mono" for="try-${li.dataset.msg}">your reading · the alphabet archive above holds every glyph</label><div><input id="try-${li.dataset.msg}" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="submit">Check</button></div><p class="hm-res" role="status"></p></form>`);
    $('.hm-try input', li).focus();
    track('drift_archive_open', { message_id: li.dataset.msg, interaction_type: 'decipher' });
  }
});
$('.hm').addEventListener('submit', (e) => {
  e.preventDefault();
  const li = e.target.closest('[data-msg]'), want = S.decode($('.hm-g', li).textContent).text.replace(/\{\w+\}/g, '').replace(/[^A-Z0-9]/g, '');
  const got = S.normalize($('input', e.target).value).replace(/[^A-Z0-9]/g, '');
  let right = 0; for (let i = 0; i < want.length; i++) if (got[i] === want[i]) right++;
  $('.hm-res', li).textContent = got === want ? 'Yes. You read it.' : `Not yet: ${right} of ${want.length} letters in the right place.`;
  if (got === want) { li.classList.add('is-read'); track('drift_archive_open', { message_id: li.dataset.msg, interaction_type: 'deciphered' }); }
});

// ── v · the font studio ─────────────────────────────────────
const fsText = $('#fs-text');
const fsSet = () => { fsText.style.fontSize = $('#fs-size').value + 'px'; fsText.style.letterSpacing = (+$('#fs-track').value / 100) + 'em'; fsText.style.lineHeight = (+$('#fs-lead').value / 100); };
const preview = (control) => trackOnce('drift_font_preview', { control });
['#fs-size', '#fs-track', '#fs-lead'].forEach((s) => $(s).addEventListener('input', () => { fsSet(); preview(s.slice(4)); }));
fsText.addEventListener('input', () => preview('typing'));
$('.fs-tog').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.fs;
  if (k === 'parchment' || k === 'dark') { $$('[data-fs=parchment],[data-fs=dark]').forEach((x) => x.setAttribute('aria-pressed', x === b)); fsText.classList.toggle('is-parchment', k === 'parchment'); }
  else { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); if (k === 'plain') fsText.classList.toggle('dg', !on); else fsText.style.fontFeatureSettings = on ? '"ss01"' : 'normal'; }
  preview(k);
});
fsSet();
$$('.fs-dl').forEach((a) => a.addEventListener('click', () => track(a.dataset.event, { file_format: a.dataset.format, file_name: a.getAttribute('href').split('/').pop() })));
$('#install').addEventListener('toggle', (e) => { if (e.target.open) trackOnce('drift_font_install_guide', { file_format: 'page' }, 'install-guide-open'); });
