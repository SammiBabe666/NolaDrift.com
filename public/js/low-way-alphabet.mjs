// The Low Way: tells the dataLayer once per page view when Part XVI, "The Written Language
// of the Drift", is reached (drift_low_way_alphabet), and how it was reached.
import { trackOnce } from './drift-analytics.mjs';
const el = document.getElementById('written-language');
if (el && 'IntersectionObserver' in window) {
  const how = () => (location.hash === '#written-language' ? 'link' : 'scroll');
  const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { trackOnce('drift_low_way_alphabet', { arrival: how() }); o.disconnect(); } }, { rootMargin: '0px 0px -40% 0px' });
  o.observe(el);
}
