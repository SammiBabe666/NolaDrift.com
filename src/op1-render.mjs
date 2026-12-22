// ─────────────────────────────────────────────────────────────
// THE OP-1 ARCHIVE — its section on /workshop/. The data is src/data/op1.mjs; search, filters and
// previews are public/js/op1-archive.js (without it, every listing still shows and downloads).
// ─────────────────────────────────────────────────────────────
import { esc, url, ext, pic, heading } from './render-core.mjs';

export const op1Anchor = (r) => `op1-${r.slug}`;
export const op1Size = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(2).replace(/\.?0+$/, '')} MB` : n >= 1024 ? `${Math.round(n / 1024)} KB` : `${n} bytes`);
const day = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const time = (s) => (s < 10 ? `${s} s` : `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`);
const isHere = (r) => r.hosting === 'hosted' && !r.unavailable && (r.files || []).length > 0;
const PLAY = '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15L20 12z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';

const fileLink = (r, f, label, cls) => `<a class="${cls}" href="${url(f.path.split('/').map(encodeURIComponent).join('/'))}" download="${esc(f.name)}" data-nd-item="op1-${esc(r.slug)}">${label}</a>`;

function listing(r, cats, cols, zip) {
  const here = isHere(r), cat = cats.get(r.category), col = cols.get(r.collection);
  const formats = here ? [...new Set(r.files.map((f) => f.format))].join(', ') : r.external?.format || '';
  const size = here ? op1Size(r.files.reduce((n, f) => n + f.size, 0)) : r.external?.size || '';
  const words = [r.title, r.description, r.creator, r.kind, cat?.name, col?.name, ...(r.files || []).map((f) => f.name), r.external?.name].filter(Boolean).join(' ').toLowerCase();
  const act = r.unavailable
    ? '<span class="op1a-off mono">not available</span>'
    : here
      ? (r.files.length === 1 ? fileLink(r, r.files[0], `<span>Download</span><span class="vh"> ${esc(r.title)}</span>`, 'btn op1a-get')
        : `<a class="btn op1a-get" href="${url(zip.path)}" download data-nd-item="op1-${esc(r.slug)}-zip"><span>Download ZIP</span><span class="vh"> of ${esc(r.title)}</span></a>`)
      : ext(r.sourceUrl, `<span>Get it on OP-1.fun ↗</span><span class="vh"> ${esc(r.title)}, externally hosted</span>`, 'btn btn-ghost op1a-get');
  return `<li class="op1a-item${here ? ' is-here' : ''}" data-cat="${esc(r.category)}" data-col="${esc(r.collection)}" data-host="${r.unavailable ? 'off' : here ? 'here' : 'ext'}" data-q="${esc(words)}">
  ${r.preview ? `<button type="button" class="op1a-play" data-preview="${url(r.preview)}" data-title="${esc(r.title)}" aria-label="Play a preview of ${esc(r.title)}">${PLAY}</button>` : '<span class="op1a-play is-none" aria-hidden="true">◇</span>'}
  <details class="op1a-more" id="${esc(op1Anchor(r))}">
    <summary><span class="op1a-name">${esc(r.title)}</span><span class="op1a-meta mono">${[esc(cat?.name || ''), esc(formats), esc(size)].filter(Boolean).join(' · ')}</span>${here || r.unavailable ? '' : '<span class="op1a-ext mono">externally hosted</span>'}</summary>
    <div class="op1a-body">
      ${r.image ? `<div class="op1a-img">${pic({ src: r.image, alt: r.alt || r.title, w: 700, h: 700 })}</div>` : ''}
      <p>${esc(r.description)}</p>
      <dl>
        <div><dt>${here ? 'made by' : 'shared by'}</dt><dd>${esc(r.creator)}</dd></div>
        <div><dt>type</dt><dd>${esc(r.kind || '')}${r.seconds ? `, ${time(r.seconds)}` : ''}</dd></div>
        ${col ? `<div><dt>collection</dt><dd>${col.url ? ext(col.url, `${esc(col.name)} ↗`) : esc(col.name)}</dd></div>` : ''}
        ${r.date ? `<div><dt>first shared</dt><dd>${esc(day(r.date))}</dd></div>` : ''}
        ${here ? r.files.map((f) => `<div><dt>original file</dt><dd>${fileLink(r, f, esc(f.name), 'text-link')} <span class="op1a-fs">${esc(f.format)}, ${op1Size(f.size)}</span></dd></div>`).join('') : r.external?.name ? `<div><dt>file</dt><dd>${esc(r.external.name)}</dd></div>` : ''}
        ${r.sourceUrl ? `<div><dt>original page</dt><dd>${ext(r.sourceUrl, 'on OP-1.fun ↗')}</dd></div>` : ''}
      </dl>
    </div>
  </details>
  ${act}
</li>`;
}

export function op1ArchiveSection({ categories, collections }, resources, bundles) {
  if (!resources.length) return '';
  const cats = new Map(categories.map((c) => [c.id, c])), cols = new Map(collections.map((c) => [c.id, c]));
  const n = (f) => resources.filter(f).length;
  const here = n(isHere), away = n((r) => !isHere(r) && !r.unavailable);
  const opt = (c, k) => { const m = n((r) => r[k] === c.id); return m ? `<option value="${esc(c.id)}">${esc(c.name)} (${m})</option>` : ''; };
  const zips = bundles.filter((b) => !b.one), zipOf = (r) => bundles.find((b) => b.one === r.id);
  return `<section class="band op1a" id="op-1-archive" aria-labelledby="op1a-h">
  ${heading({ eyebrow: 'another room · sounds for the op-1', title: 'The OP-1 Archive — SAMMIBABE Collection', id: 'op1a-h', lede: 'Drum kits, drones, bells and strange little voices for the Teenage Engineering OP-1, gathered from my SAMMIBABE profile on OP-1.fun. Wander the shelves, listen, and take something home.' })}
  <p class="op1a-note">${here ? `${here} ${here === 1 ? 'is' : 'are'} kept here and ${here === 1 ? 'downloads' : 'download'} straight from this page. ` : ''}${away ? `The other ${away} use sounds from other instruments and sample libraries, so their files stay on OP-1.fun (a free account there is needed to download).` : ''}</p>
  <form class="op1a-find js-only" role="search" aria-label="Search the OP-1 Archive">
    <label class="op1a-search"><span class="mono">search</span><input type="search" name="q" autocomplete="off" placeholder="drums, bell, choir…"></label>
    <label><span class="mono">category</span><select name="cat"><option value="">All categories</option>${categories.map((c) => opt(c, 'category')).join('')}</select></label>
    <label><span class="mono">collection</span><select name="col"><option value="">All collections</option>${collections.map((c) => opt(c, 'collection')).join('')}</select></label>
    <label><span class="mono">where</span><select name="host"><option value="">Everywhere</option>${here ? `<option value="here">Kept here (${here})</option>` : ''}${away ? `<option value="ext">On OP-1.fun (${away})</option>` : ''}</select></label>
  </form>
  <p class="op1a-count mono" role="status" aria-live="polite">${resources.length} sounds in the archive</p>
  <ol class="op1a-list">${resources.map((r) => listing(r, cats, cols, zipOf(r))).join('')}</ol>
  <p class="op1a-none" hidden>Nothing on the shelves by that name. <button type="button" class="op1a-clear">Show everything again</button></p>
  <p class="center op1a-all" hidden><button type="button" class="btn btn-ghost">Show all ${resources.length} sounds</button></p>
  ${zips.length ? `<div class="op1a-zips"><h3>Take them all at once</h3><ul>${zips.map((b) => `<li><a class="btn btn-ghost" href="${url(b.path)}" download data-nd-item="op1-zip"><span>ZIP: ${esc(b.label)}</span> <span class="mono">${b.resources.length} files · ${op1Size(b.size)}</span></a></li>`).join('')}</ul></div>` : ''}
  <details class="op1a-how"><summary>How to put these on an OP-1</summary><p>Connect the OP-1 to your computer and choose disk mode, so it appears like a USB drive. Copy drum kits into its <strong>drum</strong> folder and sampler patches into its <strong>synth</strong> folder (a folder of your own inside either one keeps things tidy), then eject it. Copy your own sounds somewhere safe first.</p></details>
</section>`;
}
