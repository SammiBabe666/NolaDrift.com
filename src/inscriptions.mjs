// ─────────────────────────────────────────────────────────────
// Places the hidden inscriptions (src/data/inscriptions.mjs) into finished pages.
// layout() and bare() in lib.mjs call placeInscriptions() on every page, so moving an
// inscription only means changing its page and slot in the registry.
// ─────────────────────────────────────────────────────────────

import { inscriptions } from './data/inscriptions.mjs';
import { DRIFT, NORTHERN } from './drift.mjs';

export const scriptOf = (m) => (m.script === 'northern' ? NORTHERN : DRIFT).script;

const VALID_SLOT = /^(hero|end|footer|(after|before):[A-Za-z][\w-]*)$/;
const VALID_DISCOVERY = ['visible', 'hover', 'veiled'];
const VALID_VISIBILITY = ['live', 'page', 'archive', 'hidden'];

// Check the registry once, at build time: unique ids, known slots, every letter has a glyph.
const seen = new Set();
for (const m of inscriptions) {
  const where = `inscription "${m.id}"`;
  if (!/^[a-z0-9-]+$/.test(m.id || '')) throw new Error(`${where}: id must be lowercase letters, numbers and hyphens`);
  if (seen.has(m.id)) throw new Error(`${where}: id used twice`);
  seen.add(m.id);
  if (!VALID_VISIBILITY.includes(m.visibility)) throw new Error(`${where}: visibility must be one of ${VALID_VISIBILITY.join(', ')}`);
  if (['live', 'page'].includes(m.visibility)) {
    if (!m.page) throw new Error(`${where}: needs a page`);
    if (!VALID_SLOT.test(m.slot || '')) throw new Error(`${where}: unknown slot "${m.slot}"`);
    if (!VALID_DISCOVERY.includes(m.discovery)) throw new Error(`${where}: discovery must be one of ${VALID_DISCOVERY.join(', ')}`);
  }
  const { unsupported } = scriptOf(m).encode(m.message);
  if (unsupported.length) throw new Error(`${where}: no glyph for ${unsupported.map((c) => JSON.stringify(c)).join(' ')}`);
}

export const glyphsOf = (m) => scriptOf(m).encode(m.message).glyphText;

// Everything about an inscription except its English, for /data/drift-inscriptions.json.
export const publicRegistry = () => inscriptions
  .filter((m) => m.visibility !== 'hidden')
  .map((m) => ({ id: m.id, glyphs: glyphsOf(m), page: ['live', 'page'].includes(m.visibility) ? m.page : null, slot: m.slot || null, discovery: m.discovery || null, visibility: m.visibility, hint: m.hint || null }));
export const archiveEntries = (which) => inscriptions.filter((m) => m.script === which && (m.visibility === 'live' || m.visibility === 'archive'));

function render(m, base) {
  const tag = m.slot === 'hero' || m.slot === 'end' ? 'div' : 'span';
  return `<${tag} class="inscription insc-${m.discovery} insc-at-${m.slot.split(':')[0]}" data-inscription="${m.id}" data-discovery="${m.discovery}"><span class="dg${m.script === 'northern' ? ' dg-north' : ''} insc-glyphs" lang="x-drift">${glyphsOf(m)}</span><a class="insc-read" href="${base}decoder/${m.script === 'northern' ? 'northern/' : ''}?read=${m.id}#decoder"><span class="vh">An inscription in the Drift script. Read it in </span>the decoder</a></${tag}>`;
}

// Insert a page's inscriptions into its finished HTML. Unplaceable ones fail the build.
export function placeInscriptions(html, path, base = '/') {
  const mine = inscriptions.filter((m) => m.page === path && ['live', 'page'].includes(m.visibility));
  for (const m of mine) {
    const el = render(m, base);
    const [kind, id] = m.slot.split(':');
    let out = html;
    if (kind === 'hero') out = html.replace(/<div class="glyph-line hero-glyphs"[^>]*>[\s\S]*?<\/div>/, el);
    else if (kind === 'footer') out = html.replace(/<(div|span) class="glyph-line (footer|gate)-glyphs"[^>]*>[\s\S]*?<\/\1>/, (all, t, w) => el.replace(/^<span|<\/span>$/g, (x) => x.replace('span', t)).replace('class="inscription', `class="inscription ${w}-inscription`));
    else if (kind === 'end') out = html.includes('</main>') ? html.replace('</main>', `${el}\n</main>`) : html.replace(/(<\/body>)/, `${el}$1`);
    else {
      const open = new RegExp(`<([a-z0-9]+)\\b[^>]*\\bid="${id}"[^>]*>`).exec(html);
      if (open) {
        if (kind === 'before') out = html.slice(0, open.index) + el + html.slice(open.index);
        else { const close = html.indexOf(`</${open[1]}>`, open.index); if (close > -1) { const at = close + open[1].length + 3; out = html.slice(0, at) + el + html.slice(at); } }
      }
    }
    if (out === html) throw new Error(`inscription "${m.id}": nowhere to put it on ${path} (slot ${m.slot})`);
    html = out;
  }
  return html;
}
