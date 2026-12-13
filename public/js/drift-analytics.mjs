// ─────────────────────────────────────────────────────────────
// Analytics for the Drift Glyph Alphabet: the Decoder, the Font Studio, the hidden
// inscriptions and The Low Way's alphabet section.
// Events go to the dataLayer of the site's one Google Tag Manager container
// (GTM-NVW5WT8J), like the Tarot Room's events; GTM sends them on to Google Analytics
// under the visitor's consent choice (see /js/consent.js). Nothing else is loaded here.
//
// Never sent: anything a visitor types or pastes. Only names, ids, counts and choices.
// See "The Drift Glyph Alphabet → Analytics" in MAINTENANCE_GUIDE.md for every event.
// ─────────────────────────────────────────────────────────────

const sent = new Set();
const sessionKey = 'nd_drift_events';
const loadSession = () => { try { return new Set(JSON.parse(sessionStorage.getItem(sessionKey) || '[]')); } catch { return new Set(); } };
const saveSession = (s) => { try { sessionStorage.setItem(sessionKey, JSON.stringify([...s])); } catch { /* storage blocked: fine */ } };

// Send one event. Parameters must never hold visitor text.
export function track(event, params = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, drift_page: location.pathname, ...params });
}

// Send an event once per page view, keyed by `key` (default: the event name).
export function trackOnce(event, params = {}, key = event) {
  if (sent.has(key)) return false;
  sent.add(key); track(event, params); return true;
}

// Send an event once per browser session (survives moving between pages).
export function trackOncePerSession(event, params = {}, key = event) {
  const s = loadSession();
  if (s.has(key) || sent.has(key)) return false;
  s.add(key); sent.add(key); saveSession(s); track(event, params); return true;
}

// A rough size, so reports can tell short notes from long letters without seeing them.
export const lengthBand = (n) => (n === 0 ? '0' : n <= 10 ? '1-10' : n <= 40 ? '11-40' : n <= 120 ? '41-120' : '120+');
