// Nola Drift — click and listening events for Google Tag Manager (GTM-NVW5WT8J).
//
// This file only adds events to the dataLayer. It sets no cookies, stores nothing and
// sends nothing by itself: Google Tag Manager decides what to do with each event, and it
// follows the visitor's privacy choice (Consent Mode, see consent.js). Without GTM, or
// with JavaScript off, nothing happens and every link works as normal.
//
// No personal information is collected: no email addresses, no form input, no query
// strings or #fragments from links (they can carry personal data), only where a link goes
// and the words on it.
//
// Every event is named nd_<something> and carries the same parameters, so one GTM
// trigger ("Custom Event", event name matches the regex ^nd_) can forward them all to GA4.
// The list of events and their parameters is in MAINTENANCE_GUIDE.md ("Events").
(function () {
  'use strict';
  window.dataLayer = window.dataLayer || [];

  // ── Configuration: which outside addresses count as what ──
  var HOSTS = [
    { test: /(^|\.)fx\.noladrift\.com$/, event: 'nd_fx_hub' },
    { test: /(^|\.)daily\.noladrift\.com$/, event: 'nd_daily_drift' },
    { test: /(^|\.)(bandcamp\.com|open\.spotify\.com|music\.apple\.com|youtube\.com|youtu\.be|soundcloud\.com|distrokid\.com)$/, event: 'nd_music_link' },
    { test: /(^|\.)(github\.com|github\.io)$/, event: 'nd_repo_link' },
  ];
  var DOWNLOAD = /\.(pdf|epub|zip|mp3|wav)$/i;
  // The site's sections, by the first part of the address.
  var section = function (path) {
    var p = path.replace(BASE, '/').split('/')[1] || '';
    return p.replace(/\.html$/, '') || 'threshold';
  };
  var BASE = (function () {
    var s = document.querySelector('script[src*="/js/track.js"]');
    var m = s && s.getAttribute('src').match(/^(.*\/)js\/track\.js/);
    return m ? m[1] : '/';
  })();

  // Tidy text for a report: one line, at most 100 characters, and never an email address.
  var clean = function (s) {
    return String(s || '').replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]').replace(/\s+/g, ' ')
      .trim().slice(0, 100);
  };
  // The link's words as written (not as styled), leaving out text only screen readers get.
  var words = function (el) {
    var out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) if (!(n.parentNode.closest && n.parentNode.closest('.vh'))) out.push(n.nodeValue);
    return out.join(' ');
  };
  // Where on the page the link was: header, menu, footer or the page itself.
  var where = function (el) {
    if (el.closest('footer')) return 'footer';
    if (el.closest('nav, header')) return 'navigation';
    return 'page';
  };

  function push(event, a, extra) {
    var data = {
      event: event,
      link_text: clean(a.getAttribute('aria-label') || words(a)),
      link_location: where(a),
      page_section: section(location.pathname),
    };
    for (var k in extra) data[k] = extra[k];
    try { window.dataLayer.push(data); } catch (e) { /* never let tracking break a click */ }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href === '#' || a.hasAttribute('data-consent-open')) return;
    // An email link: only that it was used, never the address.
    if (/^mailto:/i.test(href)) { push('nd_contact_email', a, { link_text: 'email' }); return; }
    var u;
    try { u = new URL(href, location.href); } catch (err) { return; }
    if (!/^https?:$/.test(u.protocol)) return;
    var dest = u.origin + u.pathname; // no query string, no #fragment

    if (DOWNLOAD.test(u.pathname) && !a.closest('[data-player]')) {
      push('nd_download', a, { link_url: dest, file_name: u.pathname.split('/').pop(), file_extension: u.pathname.split('.').pop().toLowerCase() });
      return;
    }
    if (u.host !== location.host) {
      for (var i = 0; i < HOSTS.length; i++) {
        if (HOSTS[i].test.test(u.hostname)) { push(HOSTS[i].event, a, { link_url: dest, link_domain: u.hostname }); return; }
      }
      push('nd_outbound', a, { link_url: dest, link_domain: u.hostname });
      return;
    }
    // Inside this site.
    var from = section(location.pathname), to = section(u.pathname);
    if (to === 'field-guide' && from === 'field-guide' && u.hash) {
      push('nd_field_guide_nav', a, { link_url: dest, chapter: u.hash.slice(1).split('--')[0] });
    } else if (to === 'observatory' && from === 'observatory' && u.pathname !== location.pathname) {
      push('nd_observatory_nav', a, { link_url: dest, observatory_area: u.pathname.replace(BASE, '/').split('/')[2] || 'map' });
    } else if (to !== from) {
      push('nd_section_nav', a, { link_url: dest, section_from: from, section_to: to });
    }
  }, true);

  // ── Listening: the first play of each track on a page ──
  var played = {};
  document.addEventListener('play', function (e) {
    var audio = e.target;
    if (!audio || audio.tagName !== 'AUDIO') return;
    var root = audio.closest('[data-player]');
    var cur = root && root.querySelector('.np-track.current');
    var title = cur ? cur.getAttribute('data-title') : clean(audio.getAttribute('src'));
    if (played[title]) return;
    played[title] = true;
    try { window.dataLayer.push({ event: 'nd_audio_play', track_title: clean(title), album: clean(root && root.getAttribute('data-album')), page_section: section(location.pathname) }); } catch (err) { /* ignore */ }
  }, true);

  // Other scripts (the Tarot Room) report their own moments through this.
  window.ndTrack = function (event, params) {
    if (!/^nd_[a-z_]+$/.test(event)) return;
    var data = { event: event, page_section: section(location.pathname) };
    for (var k in params) data[k] = clean(params[k]);
    try { window.dataLayer.push(data); } catch (e) { /* ignore */ }
  };
})();
