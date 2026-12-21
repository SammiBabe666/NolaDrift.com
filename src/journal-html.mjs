// ─────────────────────────────────────────────────────────────
// THE JOURNAL — the one set of rules for what an entry's writing may contain.
//
// Entries are written in the music admin's Journal Manager (a small rich-text editor) and
// stored as HTML in src/data/journal.json. Only these elements survive, everything else is
// reduced to its text:
//   paragraphs, headings (h2–h4), bold, italic, block quotes, links, bulleted and numbered
//   lists, line breaks, a plain section break (hr), and the place of a video (hr data-film).
// Links keep only their address (https://, http://, mailto:, a path on the site, or #anchor).
//
// The SAME file is used by the admin (public/js/journal-html.js there: it cleans writing
// before it is ever saved) and by this site (the build refuses an entry whose writing is not
// already clean). Keep the two copies identical; the admin's tests compare them.
// No imports and no node: APIs, so it runs in Node, in a Cloudflare Worker and in a browser.
// ─────────────────────────────────────────────────────────────

const BLOCK = new Set(['p', 'h2', 'h3', 'h4', 'blockquote', 'ul', 'ol', 'li', 'hr']);
const INLINE = new Set(['strong', 'em', 'a', 'br']);
const RENAME = { b: 'strong', i: 'em', h1: 'h2', h5: 'h4', h6: 'h4', div: 'p', section: 'p', article: 'p', header: 'p', footer: 'p', pre: 'p', address: 'p', figure: 'p', figcaption: 'p', dt: 'p', dd: 'p' };
const VOID = new Set(['br', 'hr']);
export const FILM = /^[a-z0-9]+(?:-[a-z0-9]+){0,30}$/;
// The videos placed in an entry's writing, by name, in order.
export const filmsIn = (html) => [...new Set([...String(html || '').matchAll(/<hr data-film="([a-z0-9-]+)">/g)].map((m) => m[1]))];
// dropped together with everything inside them
const DROP = /<(script|style|iframe|object|embed|template|svg|math|noscript|textarea|select|button|title|head|video|audio|canvas|form)\b[\s\S]*?<\/\1\s*>/gi;
const ENTITY = /&(?:#\d{1,7}|#x[0-9a-f]{1,6}|[a-z][a-z0-9]{1,31});/gi;

const escText = (s) => s.replace(/&(?!(?:#\d{1,7}|#x[0-9a-f]{1,6}|[a-z][a-z0-9]{1,31});)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\u00a0/g, '&nbsp;');
const escAttr = (s) => s.replace(/&(?!(?:#\d{1,7}|#x[0-9a-f]{1,6}|[a-z][a-z0-9]{1,31});)/gi, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// A link's address, or '' if it is not one a reader can safely follow.
export function safeHref(raw) {
  const h = decode(String(raw || '')).replace(/[\u0000-\u0020\u007f]+/g, (m, i) => (i === 0 ? '' : m.trim() ? '' : m)).trim();
  if (!h || h.length > 600 || /[<>"\s]/.test(h)) return '';
  if (/^(https?:\/\/[^/\s]+|mailto:[^\s@]+@[^\s@]+)/i.test(h)) return h;
  if (/^\/(?!\/)[^\s]*$/.test(h) || /^#[A-Za-z0-9_-]+$/.test(h)) return h;
  return '';
}

function attrOf(attrs, name) {
  const m = attrs.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : null;
}

// Clean an entry's HTML. Always returns well-formed, balanced markup made only of the
// elements above, every run of loose text inside a paragraph, and no empty paragraphs.
export function cleanJournalHtml(input) {
  let src = String(input ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
  // Plain text (no tags at all): blank lines separate paragraphs, single newlines are line breaks.
  if (!/<[a-z!/][^>]*>/i.test(src)) {
    return src.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${escText(p.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n'))}</p>`.replace(/\n/g, '<br>')).join('\n');
  }
  src = src.replace(/<!--[\s\S]*?-->/g, '').replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '').replace(/<![^>]*>/g, '').replace(/<\?[^>]*>/g, '').replace(DROP, '');

  const out = [];
  const stack = []; // open elements we have emitted
  const open = (t) => stack.includes(t);
  const top = () => stack[stack.length - 1];
  const close = (t) => { // close up to and including t
    if (!open(t)) return;
    while (stack.length) { const x = stack.pop(); out.push(`</${x}>`); if (x === t) break; }
  };
  const closeInline = () => { while (stack.length && INLINE.has(top())) out.push(`</${stack.pop()}>`); };
  // loose text or inline markup needs a paragraph (or a list item / heading / quote paragraph)
  const ensureFlow = () => {
    const t = top();
    if (t === 'p' || t === 'li' || /^h[2-4]$/.test(t) || INLINE.has(t)) return;
    if (t === 'ul' || t === 'ol') { stack.push('li'); out.push('<li>'); return; }
    stack.push('p'); out.push('<p>');
  };
  const reopen = []; // inline elements to carry across a block boundary
  const startBlock = (tag) => {
    // inline formatting open across a block boundary is closed and opened again inside
    const carried = stack.filter((x) => INLINE.has(x) && x !== 'br');
    closeInline();
    if (tag === 'li') {
      while (stack.length && !['ul', 'ol'].includes(top())) out.push(`</${stack.pop()}>`);
      if (!stack.length) { stack.push('ul'); out.push('<ul>'); }
    } else if (tag === 'ul' || tag === 'ol') {
      if (top() === 'p' || /^h[2-4]$/.test(top() || '')) out.push(`</${stack.pop()}>`);
      if (top() === 'ul' || top() === 'ol') { stack.push('li'); out.push('<li>'); }
    } else {
      // p, headings, blockquote, hr: never inside a paragraph, heading or list
      while (stack.length && top() !== 'blockquote' && !(tag === 'p' && top() === 'li')) out.push(`</${stack.pop()}>`);
      if (tag === 'blockquote' && top() === 'li') { /* a quote inside a list item is fine */ }
    }
    reopen.splice(0, reopen.length, ...carried);
  };
  const flushReopen = () => { for (const t of reopen) if (t !== 'a' && !open(t)) { stack.push(t); out.push(`<${t}>`); } reopen.length = 0; };

  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  let last = 0;
  const text = (s) => {
    if (!s) return;
    const t = s.replace(/[<>]/g, (c) => (c === '<' ? '&lt;' : '&gt;'));
    if (!t.trim()) { if (stack.length && top() !== 'ul' && top() !== 'ol' && top() !== 'blockquote') out.push(' '); return; }
    ensureFlow();
    flushReopen();
    out.push(escText(t.replace(/&lt;/g, '\u0001').replace(/&gt;/g, '\u0002').replace(/\s+/g, ' ')).replace(/\u0001/g, '&lt;').replace(/\u0002/g, '&gt;'));
  };
  for (const m of src.matchAll(re)) {
    text(src.slice(last, m.index).replace(/</g, '&lt;'));
    last = m.index + m[0].length;
    const closing = m[1] === '/';
    let tag = m[2].toLowerCase();
    tag = RENAME[tag] || tag;
    if (!BLOCK.has(tag) && !INLINE.has(tag)) continue; // unknown element: keep only its text
    if (closing) {
      if (VOID.has(tag)) continue;
      if (INLINE.has(tag)) { if (open(tag)) { const keep = []; while (top() !== tag) { const x = stack.pop(); out.push(`</${x}>`); if (INLINE.has(x)) keep.unshift(x); } out.push(`</${stack.pop()}>`); for (const k of keep) if (k !== 'a') { stack.push(k); out.push(`<${k}>`); } } continue; }
      close(tag);
      reopen.length = 0;
      continue;
    }
    if (tag === 'br') { if (stack.length && (top() === 'p' || top() === 'li' || /^h[2-4]$/.test(top()) || INLINE.has(top()))) out.push('<br>'); else { ensureFlow(); out.push('<br>'); } continue; }
    if (tag === 'hr') { // a section break, or (with data-film) the place of one of the entry's videos
      const film = attrOf(m[3], 'data-film');
      startBlock('hr'); out.push(film && FILM.test(film) ? `<hr data-film="${film}">` : '<hr>'); continue;
    }
    if (INLINE.has(tag)) {
      if (tag === 'a') {
        if (open('a')) close('a');
        const href = safeHref(attrOf(m[3], 'href'));
        if (!href) continue; // a link without a safe address keeps only its text
        ensureFlow(); flushReopen();
        stack.push('a');
        out.push(`<a href="${escAttr(href)}"${/^https?:/i.test(href) ? ' rel="noopener"' : ''}>`);
      } else { ensureFlow(); flushReopen(); if (open(tag)) continue; stack.push(tag); out.push(`<${tag}>`); }
      continue;
    }
    startBlock(tag);
    stack.push(tag);
    out.push(`<${tag}>`);
  }
  text(src.slice(last).replace(/</g, '&lt;'));
  while (stack.length) out.push(`</${stack.pop()}>`);

  let html = out.join('');
  // tidy: no empty elements, no stray spaces at the edges of blocks, one block per line
  for (let prev = ''; prev !== html;) {
    prev = html;
    html = html
      .replace(/<(strong|em)>\s*<\/\1>/g, '')
      .replace(/<a [^>]*>\s*<\/a>/g, '')
      .replace(/<(p|h[2-4]|li)>(?:\s|&nbsp;|<br>)*<\/\1>/g, '')
      .replace(/<(ul|ol|blockquote)>\s*<\/\1>/g, '')
      .replace(/<(p|h[2-4]|li)>\s+/g, '<$1>')
      .replace(/(?:\s|<br>)+<\/(p|h[2-4]|li)>/g, '</$1>');
  }
  html = html.replace(/ {2,}/g, ' ').replace(/<\/(p|h[2-4]|ul|ol|blockquote|li)>\s*/g, '</$1>\n').replace(/(<hr(?: data-film="[a-z0-9-]+")?>)\s*/g, '$1\n').replace(/\s*<(p|h[2-4]|ul|ol|blockquote|li|hr(?: data-film="[a-z0-9-]+")?)>/g, '\n<$1>').replace(/\n{2,}/g, '\n').trim();
  return html;
}

// The words of an entry, without markup (for summaries, word counts and comparing versions).
export function journalText(html) {
  return decode(String(html || '').replace(/<br>/g, '\n').replace(/<\/(p|h[2-4]|li|blockquote)>/g, '\n\n').replace(/<[^>]+>/g, '')
    .replace(ENTITY, (e) => (e === '&nbsp;' ? ' ' : e)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

export const wordCount = (html) => (journalText(html).match(/[\p{L}\p{N}’']+/gu) || []).length;
