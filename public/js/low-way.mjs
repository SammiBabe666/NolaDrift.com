// The Low Way (/the-low-way/): the three reading modes of the Parallel Manuscript, kept in
// place when switching, and its events for the dataLayer (GTM-NVW5WT8J). Nothing typed is sent.
import { track, trackOnce } from './drift-analytics.mjs';

const page = document.querySelector('.lowway-page');
const buttons = [...document.querySelectorAll('.ed-btns [data-ed]')];
const EVENTS = { english: 'low_way_english_view', parallel: 'low_way_parallel_view', glyph: 'low_way_glyph_view' };
const KEY = 'nd_lowway_edition';
const narrow = () => matchMedia('(max-width: 47.99rem)').matches;

// the passage at the top of the screen, so a switch keeps the reader where they were
function anchor() {
  for (const el of page.querySelectorAll('[data-pair], h2, .orn')) {
    const r = el.getBoundingClientRect();
    if (r.bottom > 80 && el.offsetParent !== null) return { el, top: r.top };
  }
  return null;
}
function setEdition(ed, how) {
  if (!EVENTS[ed]) ed = 'english';
  const a = how === 'load' ? null : anchor();
  page.dataset.ed = ed;
  buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.ed === ed));
  if (a) window.scrollTo({ top: window.scrollY + a.el.getBoundingClientRect().top - a.top, behavior: 'instant' });
  try { localStorage.setItem(KEY, ed); } catch { /* fine */ }
  track(EVENTS[ed], { arrival: how, layout: ed === 'parallel' && narrow() ? 'stacked' : ed === 'parallel' ? 'side-by-side' : 'single' });
}
const fromUrl = new URLSearchParams(location.search).get('edition');
let saved = null; try { saved = localStorage.getItem(KEY); } catch { /* fine */ }
setEdition(fromUrl || saved || 'english', fromUrl ? 'link' : saved ? 'remembered' : 'load');
buttons.forEach((b) => b.addEventListener('click', () => setEdition(b.dataset.ed, 'switch')));

// downloads
document.addEventListener('click', (e) => {
  const a = e.target.closest('a.lw-dl'); if (!a) return;
  if (a.hasAttribute('data-lw-font')) return track('low_way_font_download', { link: 'font-studio' });
  const ed = a.dataset.lwEd, kind = a.dataset.lwKind, file = a.getAttribute('href').split('/').pop();
  const ev = ed === 'english' ? 'low_way_english_download' : ed === 'glyph' ? 'low_way_glyph_download' : kind === 'epub' ? 'low_way_epub_download' : 'low_way_pdf_download';
  track(ev, { edition: ed, file_format: kind, file_name: file });
});

// moving between sections from the contents
document.querySelector('.lowway-page .toc')?.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (a) track('low_way_section_navigation', { section_id: a.getAttribute('href').slice(1), edition: page.dataset.ed });
});

// Part XVI reached (the alphabet section)
const xvi = document.getElementById('written-language');
if (xvi && 'IntersectionObserver' in window) {
  const o = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { trackOnce('drift_low_way_alphabet', { arrival: location.hash === '#written-language' ? 'link' : 'scroll', edition: page.dataset.ed }); o.disconnect(); } }, { rootMargin: '0px 0px -40% 0px' });
  o.observe(xvi);
}
