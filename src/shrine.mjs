// ─────────────────────────────────────────────────────────────
// THE SHRINE OF THE OLD ONES — /shrine/ and one page per prayer (/shrine/<slug>/).
// Prayers: src/data/shrine.json (written by the Prayer Manager in the music admin).
// Templates: src/shrine-render.mjs (shared with the admin's preview).
// ─────────────────────────────────────────────────────────────
import { abs, esc, url, ver } from './lib.mjs';
import { prayers } from './data/shrine.mjs';
import { describe } from './journal.mjs';
import { shrineHead, shrineBody, prayerBody, prayerPath, shrineTitle, shrineIntro, altar, altOfPrayer } from './shrine-render.mjs';

const ARTIST = () => ({ '@type': 'MusicGroup', '@id': abs('/') + '#nola-drift', name: 'Nola Drift', url: abs('/artist/') });
const SHARE = '/images/shrine/altar-share.jpg';
const SOURCES = ['src/data/shrine.json', 'src/shrine.mjs', 'src/shrine-render.mjs'];
const ROOM_ID = () => abs('/shrine/') + '#shrine';

// The panel that shows a prayer card before it is saved, what the cards are drawn from, and the
// script that draws them (in the visitor's browser: nothing is uploaded).
const cardParts = (list) => `<dialog class="relic sh-relic" aria-labelledby="sh-relic-t" aria-describedby="sh-relic-d">
  <form method="dialog" class="relic-x-form"><button class="relic-x" aria-label="Close">×</button></form>
  <p class="eyebrow mono">from the shrine</p>
  <h2 id="sh-relic-t">A prayer to keep</h2>
  <p id="sh-relic-d" class="relic-desc">The whole prayer, made into an image to save, print or keep close.</p>
  <fieldset class="relic-choice"><legend class="mono">shape</legend>
    <label class="relic-opt"><input type="radio" name="sh-shape" value="scroll" checked><span><b>One long scroll</b><small>a single image</small></span></label>
    <label class="relic-opt"><input type="radio" name="sh-shape" value="cards"><span><b>A set of cards</b><small>portrait 4:5, easy to share</small></span></label>
  </fieldset>
  <div class="relic-stage" aria-busy="true"><p class="relic-wait mono">Drawing your card…</p><ol class="relic-pages" aria-label="Preview of the prayer card"></ol></div>
  <p class="relic-status" role="status" aria-live="polite"></p>
  <div class="relic-hold" hidden></div>
  <div class="relic-actions"><button type="button" class="btn" data-relic="save">Download</button><button type="button" class="btn btn-ghost" data-relic="back">Back to the prayer</button></div>
</dialog>
<script type="application/json" id="shrine-prayers">${JSON.stringify(list.map((p) => ({
    id: p.id, slug: p.slug, title: p.title, subtitle: p.subtitle || '', dedication: p.dedication || '', deities: p.deities || [], text: p.text, closing: p.closing || '',
    photo: url((p.image || altar.src) + '.jpg'), w: p.image ? p.width : altar.w, h: p.image ? p.height : altar.h,
  }))).replace(/</g, '\\u003c')}</script>
<script src="${url('/js/shrine-card.js')}?v=${ver('/js/shrine-card.js')}" data-parchment="${url('/images/journal/parchment-tile.jpg')}" data-signature="${url('/images/nola-drift-blackletter.png')}" defer></script>`;

const changed = (p) => { const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(p.updatedAt || p.date + 'T12:00:00Z')); return d < p.date ? p.date : d; };

function room() {
  return {
    path: '/shrine/',
    sources: SOURCES,
    lastmod: prayers.length ? prayers.map(changed).sort().pop() : undefined,
    title: shrineTitle,
    description: 'The Shrine of the Old Ones: prayers, invocations, offerings and reflections by Nola Drift, addressed to Inanna, Nebu, Enki, Nanna, Ereshkigal and Nergal.',
    image: SHARE,
    imageAlt: altar.alt,
    dataLayer: { content_group: 'shrine' },
    bodyClass: 'shrine-page shrine-room',
    jsonld: [{
      '@context': 'https://schema.org', '@type': 'Collection', '@id': ROOM_ID(), name: shrineTitle, description: shrineIntro,
      url: abs('/shrine/'), inLanguage: 'en', author: ARTIST(),
      hasPart: prayers.map((p) => ({ '@type': 'CreativeWork', '@id': abs(prayerPath(p)) + '#prayer', name: p.title, url: abs(prayerPath(p)), datePublished: p.date })),
    }],
    body: `${shrineHead()}
${shrineBody(prayers)}`,
    scripts: prayers.length ? cardParts(prayers) : '',
  };
}

function page(p) {
  const canonical = abs(prayerPath(p));
  const description = describe(p.intro || p.text, `A prayer from ${shrineTitle}, by Nola Drift.`);
  return {
    path: prayerPath(p),
    sources: SOURCES,
    lastmod: changed(p),
    title: `${p.title} · ${shrineTitle}`,
    ogTitle: p.title,
    crumb: p.title,
    description,
    image: p.image || SHARE,
    imageAlt: p.image ? altOfPrayer(p) : altar.alt,
    ogType: 'article',
    dataLayer: { content_group: 'shrine', prayer_id: p.id },
    bodyClass: 'shrine-page',
    threads: false,
    jsonld: [{
      '@context': 'https://schema.org', '@type': 'CreativeWork', '@id': canonical + '#prayer', name: p.title, ...(p.subtitle ? { alternativeHeadline: p.subtitle } : {}),
      genre: 'prayer', text: p.text, url: canonical, datePublished: p.date, dateModified: changed(p), inLanguage: 'en', identifier: p.id, author: ARTIST(),
      ...(p.deities?.length ? { about: p.deities.map((name) => ({ '@type': 'Thing', name })) } : {}),
      isPartOf: { '@type': 'Collection', '@id': ROOM_ID(), name: shrineTitle, url: abs('/shrine/') },
    }],
    head: `<meta property="article:published_time" content="${esc(p.date)}">`,
    body: prayerBody(p, prayers),
    scripts: cardParts([p]),
  };
}

export const shrinePages = () => [room(), ...prayers.map(page)];
