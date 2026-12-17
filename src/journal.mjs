// ─────────────────────────────────────────────────────────────
// THE JOURNAL — /journal/ and one page per entry (/journal/<slug>/).
// Entries: src/data/journal.json (written by the Journal Manager in the music admin).
// Templates: src/journal-render.mjs (shared with the admin's preview).
// Writing rules: src/journal-html.mjs (the build refuses writing that is not already clean).
// ─────────────────────────────────────────────────────────────
import { abs, esc, url, shareImage, pageHero } from './lib.mjs';
import { journal } from './data/journal.mjs';
import { journalCover, journalIndexBody, journalEntryBody, entryPath, journalIntro } from './journal-render.mjs';
import { cleanJournalHtml, journalText, wordCount } from './journal-html.mjs';

const ARTIST = () => ({ '@type': 'MusicGroup', '@id': abs('/') + '#nola-drift', name: 'Nola Drift', url: abs('/artist/') });
const JOURNAL_ID = () => abs('/journal/') + '#journal';
// The sharing picture used when an entry has none of its own: the parchment, with the title.
export const JOURNAL_SHARE = '/images/journal/journal-share.jpg';
const JOURNAL_SHARE_ALT = 'The Journal of Nola Drift: the title in blackletter ink on aged parchment';
// The day (Eastern time, as the site counts days) of an ISO time.
const dayOf = (iso, fallback) => (iso ? new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso)) : fallback);
const SOURCES = ['src/data/journal.json', 'src/journal.mjs', 'src/journal-render.mjs', 'src/journal-html.mjs'];

// A description of 50–300 characters, ending on a whole word.
export function describe(text, fallback) {
  let d = String(text || '').replace(/\s+/g, ' ').trim();
  if (d.length < 50) d = `${d ? d.replace(/[.!?…]?$/, '.') + ' ' : ''}${fallback}`.trim();
  if (d.length > 300) d = d.slice(0, 290).replace(/\s+\S*$/, '') + '…';
  return d;
}

// Every entry's writing must already be exactly as the shared rules would clean it.
for (const e of journal) {
  if (cleanJournalHtml(e.content) !== e.content) throw new Error(`journal: the writing of ${e.id} contains markup that is not allowed (src/journal-html.mjs). Save it again from the Journal Manager.`);
}

function entryPage(e) {
  const canonical = abs(entryPath(e));
  const description = describe(e.seoDescription || e.summary || journalText(e.content), 'A page from The Journal of Nola Drift.');
  const img = e.socialImage || e.image || JOURNAL_SHARE;
  const imgAlt = e.socialImage ? e.socialAlt || e.imageAlt : e.image ? e.imageAlt : JOURNAL_SHARE_ALT;
  const modified = dayOf(e.updatedAt, e.date) < e.date ? e.date : dayOf(e.updatedAt, e.date);
  const title = e.seoTitle || e.title;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': canonical + '#entry',
    headline: title.slice(0, 110),
    ...(e.subtitle ? { alternativeHeadline: e.subtitle } : {}),
    description,
    datePublished: e.date,
    dateModified: modified,
    url: canonical,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical + '#page' },
    image: abs(shareImage(img).path),
    author: ARTIST(),
    publisher: ARTIST(),
    isPartOf: { '@type': 'Blog', '@id': JOURNAL_ID(), name: 'The Journal', url: abs('/journal/') },
    inLanguage: 'en',
    wordCount: wordCount(e.content),
    identifier: e.id,
    ...(e.category ? { articleSection: e.category } : {}),
    ...(e.tags?.length ? { keywords: e.tags.join(', ') } : {}),
  };
  return {
    path: entryPath(e),
    sources: SOURCES,
    lastmod: modified,
    title: `${title} · The Journal`,
    ogTitle: title,
    crumb: e.title,
    description,
    image: img,
    imageAlt: imgAlt,
    ogType: 'article',
    jsonld: [ld],
    // Read by the Google Tag Manager page view (no extra event): which entry this is.
    dataLayer: { content_group: 'journal', journal_entry_id: e.id, journal_entry_number: e.number },
    head: `<meta property="article:published_time" content="${esc(e.date)}">
<meta property="article:modified_time" content="${esc(modified)}">
<meta property="article:author" content="${esc(abs('/artist/'))}">
${e.category ? `<meta property="article:section" content="${esc(e.category)}">\n` : ''}${(e.tags || []).map((t) => `<meta property="article:tag" content="${esc(t)}">`).join('\n')}`,
    bodyClass: 'journal-page',
    threads: false,
    body: journalEntryBody(e, journal),
  };
}

function indexPage() {
  const last = journal.length ? journal[journal.length - 1] : null;
  return {
    path: '/journal/',
    sources: SOURCES,
    lastmod: last ? journal.map((e) => { const d = dayOf(e.updatedAt, e.date); return d < e.date ? e.date : d; }).sort().pop() : undefined,
    title: 'The Journal',
    description: 'The Journal of Nola Drift: a living book of writings, observations, creative discoveries and reflections from the world of haunted comfort music.',
    image: JOURNAL_SHARE,
    imageAlt: JOURNAL_SHARE_ALT,
    jsonld: [{
      '@context': 'https://schema.org',
      '@type': 'Blog',
      '@id': JOURNAL_ID(),
      name: 'The Journal',
      description: journalIntro,
      url: abs('/journal/'),
      inLanguage: 'en',
      author: ARTIST(),
      publisher: ARTIST(),
      ...(journal.length ? { blogPost: journal.map((e) => ({ '@type': 'BlogPosting', '@id': abs(entryPath(e)) + '#entry', headline: (e.seoTitle || e.title).slice(0, 110), url: abs(entryPath(e)), datePublished: e.date })) } : {}),
    }],
    dataLayer: { content_group: 'journal' },
    bodyClass: 'journal-page journal-index',
    body: `${journalCover()}
${journalIndexBody(journal)}`,
  };
}

// An address an entry used to have: forwards to where it lives now (GitHub Pages can't send a 301).
function forwardPage(e, old) {
  const dest = abs(entryPath(e));
  return {
    path: `/journal/${old}/`,
    title: `${e.title} (moved)`,
    description: `This page of The Journal of Nola Drift has a new address: ${e.title}.`,
    forwardTo: dest,
    noSitemap: true,
    threads: false,
    head: `<meta http-equiv="refresh" content="0; url=${esc(dest)}">
<script>location.replace(${JSON.stringify(dest)} + location.hash)</script>`,
    body: `${pageHero({ eyebrow: 'the journal', title: 'This page has moved', lede: `<a href="${url(entryPath(e))}">Continue to “${esc(e.title)}” →</a>`, motif: false })}`,
  };
}

export function journalPages() {
  const taken = new Set(journal.map((e) => e.slug));
  const forwards = journal.flatMap((e) => (e.formerSlugs || []).filter((s) => !taken.has(s)).map((s) => forwardPage(e, s)));
  return [indexPage(), ...journal.map(entryPage), ...forwards];
}
