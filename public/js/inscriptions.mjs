// Notices when a visitor finds one of the hidden inscriptions (src/data/inscriptions.mjs)
// and tells the dataLayer once per inscription per visit: drift_hidden_message_found.
//   visible: on screen for 1.5 seconds · hover/veiled: pointed at, focused, tapped, selected or copied
// A tap on a touch screen also opens the inscription's "the decoder" link.
import { trackOncePerSession } from './drift-analytics.mjs';

const found = (el, how) => {
  el.classList.add('is-found');
  trackOncePerSession('drift_hidden_message_found', { message_id: el.dataset.inscription, discovery_method: el.dataset.discovery, interaction_type: how }, 'found:' + el.dataset.inscription);
};

const all = [...document.querySelectorAll('[data-inscription]')];
const timers = new Map();
const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) timers.set(e.target, setTimeout(() => { found(e.target, 'seen'); io.unobserve(e.target); }, 1500));
    else clearTimeout(timers.get(e.target));
  }
}, { threshold: 0.9 }) : null;

for (const el of all) {
  if (el.dataset.discovery === 'visible' && io) io.observe(el);
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') found(el, 'hover'); });
  el.addEventListener('focusin', () => found(el, 'focus'));
  el.addEventListener('copy', () => found(el, 'copy'));
  el.addEventListener('click', (e) => {
    if (e.target.closest('.insc-read')) return found(el, 'decoder-link');
    el.classList.add('is-open'); found(el, 'tap');
  });
}
document.addEventListener('selectionchange', () => {
  const n = document.getSelection()?.anchorNode;
  const el = n && (n.nodeType === 1 ? n : n.parentElement)?.closest?.('[data-inscription]');
  if (el && String(document.getSelection()).trim()) found(el, 'select');
});
document.addEventListener('click', (e) => { for (const el of all) if (!el.contains(e.target)) el.classList.remove('is-open'); });
