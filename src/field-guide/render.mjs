// ─────────────────────────────────────────────────────────────
// The Nola Drift Field Guide: manuscript → HTML.
//
// One renderer for every edition, so the words are laid out the same way
// everywhere. The PDF and EPUB call it with no options (a plain reading
// edition). The website passes `web` hooks to add its cross-links; those
// additions are marked data-web so the integrity check can set them aside,
// and a contextual link only ever wraps words that are already there.
// No dependencies.
// ─────────────────────────────────────────────────────────────

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Wrap the first occurrence of each phrase in a link, without changing a word.
function linkPhrases(text, links = []) {
  let html = esc(text);
  for (const l of links) {
    const p = esc(l.phrase);
    const i = html.indexOf(p);
    if (i < 0) throw new Error(`cross-link phrase not found: "${l.phrase}"`);
    const ext = /^https?:/.test(l.href);
    const a = `<a class="fg-xref" href="${esc(l.href)}" data-xref="${esc(l.id)}"${l.title ? ` title="${esc(l.title)}"` : ''}${ext ? ' rel="noopener" target="_blank"' : ''}>${p}${ext ? '<span class="vh" data-web> (opens in a new tab)</span>' : ''}</a>`;
    html = html.slice(0, i) + a + html.slice(i + p.length);
  }
  return html;
}

const isFinalNote = (b) => b.type === 'h3' && /FINAL NOTE/i.test(b.text);

// Render one chapter. `web` (optional): {
//   phrase(chapterId, text) → [{ id, phrase, href, title? }]   contextual links inside a block
//   seeAlso(chapterId, anchorId|null) → html                   a "see also" note at the end of a section / chapter
// }
export function renderChapter(c, { web = null, headingLevel = 2, art = '' } = {}) {
  const H = headingLevel;
  const t = (text) => (web ? linkPhrases(text, web.phrase(c.id, text)) : esc(text));
  const out = [];
  const open = []; // stack of { level, id } for "see also" notes
  const flush = (level) => {
    while (open.length && open[open.length - 1].level >= level) {
      const s = open.pop();
      if (web) out.push(web.seeAlso(c.id, s.id) || '');
    }
  };
  out.push(`<section class="fg-chapter fg-${c.id}" id="${c.id}" aria-labelledby="${c.id}-h">`);
  out.push(`<header class="fg-ch-head">`);
  out.push(c.roman
    ? `<h${H} id="${c.id}-h" class="fg-ch-title"><span class="fg-roman">${c.roman}.</span> <span class="fg-ch-name">${esc(c.title)}</span></h${H}>`
    : `<h${H} id="${c.id}-h" class="fg-ch-title"><span class="fg-ch-name">${esc(c.title)}</span></h${H}>`);
  if (c.subtitle) out.push(`<p class="fg-ch-sub">${esc(c.subtitle)}</p>`);
  if (c.meta.length) out.push(`<dl class="fg-meta">${c.meta.map((m) => `<div><dt>${esc(m.term)}</dt> <dd>${esc(m.text)}</dd></div>`).join('')}</dl>`);
  out.push(`</header>`);
  if (art) out.push(art);

  let terms = null;
  let inFinal = false;
  const closeTerms = () => { if (terms) { out.push(`<dl class="fg-terms${c.id === 'language-of-the-drift' ? ' fg-glossary' : ''}">${terms.join('')}</dl>`); terms = null; } };
  for (const b of c.blocks) {
    if (b.type !== 'term') closeTerms();
    if (/^h[345]$/.test(b.type)) {
      const level = +b.type[1];
      flush(level);
      if (isFinalNote(b)) { inFinal = true; out.push(`<div class="fg-final-note" id="${b.id}-note">`); }
      const hl = Math.min(6, level - 3 + H + 1);
      out.push(`<h${hl} id="${b.id}" class="fg-h${level}">${esc(b.text)}</h${hl}>`);
      open.push({ level, id: b.id.replace(`${c.id}--`, '') });
      continue;
    }
    switch (b.type) {
      case 'p': out.push(`<p>${t(b.text)}</p>`); break;
      case 'list': out.push(`<ul class="fg-list">${b.items.map((i) => `<li>${t(i)}</li>`).join('')}</ul>`); break;
      case 'term': (terms ||= []).push(`<div><dt>${esc(b.term)}</dt> <dd>${t(b.text)}</dd></div>`); break;
      case 'note': out.push(`<div class="fg-note" role="note"><p><span class="fg-note-label">${esc(b.label)}</span> ${t(b.text)}</p></div>`); break;
      case 'sig': out.push(`<p class="fg-sig">${esc(b.text)}</p>`); break;
      case 'divider': out.push(`<hr class="fg-rule">`); break;
      default: throw new Error(`unknown block ${b.type}`);
    }
  }
  closeTerms();
  flush(3);
  if (inFinal) out.push(`</div>`);
  if (web) out.push(web.seeAlso(c.id, null) || '');
  out.push(`</section>`);
  return out.join('\n');
}

// The title block (title, subtitle, attribution), exactly as the manuscript opens.
export const renderTitleBlock = (book, { h = 1, cls = 'fg-titleblock' } = {}) =>
  `<header class="${cls}"><h${h} class="fg-title">${esc(book.title)}</h${h}><p class="fg-subtitle">${esc(book.subtitle)}</p><p class="fg-attribution">${esc(book.attribution)}</p></header>`;

// A chapter's opening picture (assets/chapter-art/art.json): `src` is where the edition finds the file.
export const renderArt = (a, src, { cls = 'fg-art', extra = '' } = {}) =>
  a ? `<figure class="${cls}"><img src="${esc(src)}" alt="${esc(a.alt)}"${extra}/></figure>` : '';

// Contents entries: [{ id, label, title, subtitle }]
export const contents = (book) => book.chapters.map((c) => ({ id: c.id, roman: c.roman, title: c.title, subtitle: c.subtitle, number: c.number }));

// Title Case for a chapter name written in capitals ("THE LOW WAY" → "The Low Way"),
// for navigation only; the chapter headings themselves keep the manuscript's capitals.
const SMALL = new Set(['of', 'the', 'is', 'a', 'and', 'to', 'in']);
export const titleCase = (s) => s.toLowerCase().split(' ').map((w, i) => (i > 0 && SMALL.has(w) && !(w === 'is') ? w : w[0].toUpperCase() + w.slice(1))).join(' ');
