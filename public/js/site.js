// Nola Drift — small enhancements. Every page works without this file.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Mobile menu ────────────────────────────────────────
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    // While the menu sheet is open, everything behind it is inert, so keyboard and
    // screen-reader focus stays inside the menu (and the button that closes it).
    var behind = function () {
      return Array.prototype.filter.call(document.body.children, function (el) { return el.tagName !== 'HEADER' && el.tagName !== 'SCRIPT' && !el.classList.contains('skip'); })
        .concat(Array.prototype.slice.call(document.querySelectorAll('.masthead > .brand')));
    };
    var setOpen = function (open) {
      if (!open && !nav.classList.contains('open')) return;
      btn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
      btn.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
      document.documentElement.style.overflow = open ? 'hidden' : '';
      behind().forEach(function (el) { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
      if (open) { var first = nav.querySelector('a'); if (first) first.focus(); }
    };
    // What can take focus in the menu right now (links inside a closed group are hidden).
    var stops = function () { return Array.prototype.filter.call(nav.querySelectorAll('a, summary'), function (el) { return el.offsetParent !== null || el.getClientRects().length; }); };
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); btn.focus(); }
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    // Keep Tab inside the open menu: from the last link back to the close button.
    nav.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !nav.classList.contains('open')) return;
      var items = stops();
      if (!e.shiftKey && document.activeElement === items[items.length - 1]) { e.preventDefault(); btn.focus(); }
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && nav.classList.contains('open')) { var items = stops(); e.preventDefault(); (e.shiftKey ? items[items.length - 1] : items[0]).focus(); }
    });
    var wide = window.matchMedia('(min-width: 90.01rem)');
    if (wide.addEventListener) wide.addEventListener('change', function (m) { if (m.matches) setOpen(false); });
  }

  // ── Menu groups (Explore the Drift) ────────────────────
  // A <details>, so it opens by click, Enter or Space with no script at all. On wide
  // screens it is a small panel: Escape, a click elsewhere, or tabbing away closes it.
  // In the phone menu it is open already when you are on one of its pages.
  var groups = Array.prototype.slice.call(document.querySelectorAll('.nav-d'));
  var wideNav = window.matchMedia('(min-width: 90.01rem)');
  groups.forEach(function (d) {
    if (d.hasAttribute('data-here') && !wideNav.matches) d.open = true;
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && d.open && wideNav.matches) { e.stopPropagation(); d.open = false; d.querySelector('summary').focus(); }
    });
    d.addEventListener('focusout', function (e) { if (wideNav.matches && d.open && e.relatedTarget && !d.contains(e.relatedTarget)) d.open = false; });
  });
  document.addEventListener('click', function (e) { if (!wideNav.matches) return; groups.forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; }); });

  // ── Field Guide: contents ──────────────────────────────
  // Folded on small screens (it sits at the top of the page), open as a sidebar on wide
  // ones; the chapter you are reading is marked in it.
  var fgToc = document.querySelector('.fg-toc-d');
  if (fgToc) {
    var wideToc = window.matchMedia('(min-width: 64rem)');
    var fitToc = function () { fgToc.open = wideToc.matches; };
    fitToc();
    if (wideToc.addEventListener) wideToc.addEventListener('change', fitToc);
    fgToc.addEventListener('click', function (e) { if (e.target.closest('a') && !wideToc.matches) fgToc.open = false; });
    var tocLinks = Array.prototype.slice.call(fgToc.querySelectorAll('ol a'));
    if ('IntersectionObserver' in window) {
      var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          tocLinks.forEach(function (a) { if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      document.querySelectorAll('.fg-chapter').forEach(function (c) { seen.observe(c); });
    }
  }

  // ── Gentle reveal on scroll ────────────────────────────
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.band > *, .instrument, .project, .work, .lowway-page .chap, .lowway-page .tenet').forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('reveal'); io.observe(el); }
    });
  }

  // ── Reading progress (The Low Way) ─────────────────────
  var bar = document.querySelector('.progress');
  if (bar) {
    var tick = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', h > 0 ? Math.min(1, window.scrollY / h) : 0);
    };
    window.addEventListener('scroll', tick, { passive: true }); tick();
  }

  // ── Folding panels (the free-book sticker): Escape closes and returns focus ──
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('details.book-sticker[open]');
    if (open && open.contains(document.activeElement)) { open.open = false; open.querySelector('summary').focus(); }
  });

  // ── Print button (press kit) ───────────────────────────
  var pr = document.querySelector('[data-print]');
  if (pr) pr.addEventListener('click', function () { window.print(); });

  // ── Audio player ───────────────────────────────────────
  var players = [];
  var fmt = function (s) { if (!isFinite(s)) return '0:00'; s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  document.querySelectorAll('[data-player]').forEach(function (root) {
    var audio = root.querySelector('audio');
    var links = Array.prototype.slice.call(root.querySelectorAll('.np-track'));
    var play = root.querySelector('[data-play]');
    var seek = root.querySelector('.np-seek');
    var cur = root.querySelector('.np-cur');
    var dur = root.querySelector('.np-dur');
    var title = root.querySelector('.np-title');
    var i = -1, seeking = false;
    root.classList.add('ready');
    players.push(audio);
    // listening only: no "Save audio as…" menu on the player
    root.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    audio.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    function load(n, autoplay) {
      i = (n + links.length) % links.length;
      var a = links[i];
      audio.src = a.getAttribute('data-src');
      title.textContent = '';
      var num = document.createElement('span'); num.className = 'np-num'; num.textContent = String(i + 1).padStart(2, '0') + ' · ';
      title.appendChild(num); title.appendChild(document.createTextNode(a.dataset.title));
      dur.textContent = a.querySelector('.np-time').textContent;
      links.forEach(function (l, k) { l.classList.toggle('current', k === i); if (k === i) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
      seek.value = 0; cur.textContent = '0:00';
      seek.setAttribute('aria-label', 'Position in ' + a.dataset.title); seek.setAttribute('aria-valuetext', '0:00 of ' + dur.textContent);
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: a.dataset.title, artist: 'Nola Drift', album: root.dataset.album, artwork: [{ src: root.dataset.art, sizes: '700x700', type: 'image/jpeg' }] });
      }
      if (autoplay) audio.play().catch(function () {});
    }
    function toggle() { if (i < 0) load(0, true); else if (audio.paused) audio.play().catch(function () {}); else audio.pause(); }
    function sync() {
      var playing = !audio.paused;
      root.classList.toggle('playing', playing);
      play.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + title.textContent);
    }

    play.addEventListener('click', toggle);
    root.querySelector('[data-prev]').addEventListener('click', function () { load(audio.currentTime > 3 || i < 0 ? Math.max(i, 0) : i - 1, true); });
    root.querySelector('[data-next]').addEventListener('click', function () { load(i + 1, true); });
    links.forEach(function (a, k) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        if (k === i) toggle(); else load(k, true);
      });
    });
    audio.addEventListener('play', function () {
      players.forEach(function (p) { if (p !== audio) p.pause(); }); // one voice at a time
      sync();
      if ('mediaSession' in navigator) {
        navigator.mediaSession.setActionHandler('play', function () { audio.play(); });
        navigator.mediaSession.setActionHandler('pause', function () { audio.pause(); });
        navigator.mediaSession.setActionHandler('previoustrack', function () { load(i - 1, true); });
        navigator.mediaSession.setActionHandler('nexttrack', function () { load(i + 1, true); });
      }
    });
    audio.addEventListener('pause', sync);
    audio.addEventListener('loadedmetadata', function () { dur.textContent = fmt(audio.duration); });
    audio.addEventListener('timeupdate', function () {
      if (seeking || !audio.duration) return;
      seek.value = Math.round((audio.currentTime / audio.duration) * 1000);
      cur.textContent = fmt(audio.currentTime);
      seek.setAttribute('aria-valuetext', fmt(audio.currentTime) + ' of ' + fmt(audio.duration));
      seek.style.setProperty('--fill', seek.value / 10 + '%');
    });
    audio.addEventListener('ended', function () { if (i < links.length - 1) load(i + 1, true); else { sync(); } });
    seek.addEventListener('input', function () {
      seeking = true;
      seek.style.setProperty('--fill', seek.value / 10 + '%');
      if (audio.duration) cur.textContent = fmt((seek.value / 1000) * audio.duration);
    });
    // A link like /demos/#stay-strange lands on that demo in the player and starts it.
    // If the browser won't start sound by itself, the demo waits, cued, with play glowing.
    function cueFromHash() {
      var slug = decodeURIComponent(location.hash.slice(1));
      if (!slug) return;
      var k = links.findIndex(function (l) { return l.dataset.slug === slug; });
      if (k < 0) return;
      load(k, false);
      root.scrollIntoView({ block: 'center' });
      audio.play().catch(function () { root.classList.add('cued'); play.focus({ preventScroll: true }); });
    }
    audio.addEventListener('play', function () { root.classList.remove('cued'); });
    if (links.some(function (l) { return l.dataset.slug; })) {
      window.addEventListener('hashchange', cueFromHash);
      if (document.readyState === 'complete') cueFromHash(); else window.addEventListener('load', cueFromHash);
    }
    seek.addEventListener('change', function () {
      seeking = false;
      if (i < 0) { load(0, false); audio.addEventListener('loadedmetadata', function once() { audio.currentTime = (seek.value / 1000) * audio.duration; audio.removeEventListener('loadedmetadata', once); }); audio.load(); return; }
      if (audio.duration) audio.currentTime = (seek.value / 1000) * audio.duration;
    });
  });
})();

// The Journal: which way a reader came into an entry (What's new, the contents, the newest
// page). One dataLayer event per click for Google Tag Manager; only the entry's id and where
// the link was, never anything the reader typed. No extra page view is sent.
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-journal-from]');
    if (!a) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'journal_open', journal_from: a.getAttribute('data-journal-from'), journal_entry_id: a.getAttribute('data-journal-id') || '' });
  });
})();
