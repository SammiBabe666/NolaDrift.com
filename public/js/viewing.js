/* Nola Drift · The Viewing Room: counts how videos on noladrift.com are watched.
 *
 * Loaded only on pages with a video. It listens to the players and changes nothing about them.
 *
 *  - One play = three seconds of real watching (or most of a shorter video). Pausing, carrying on, or
 *    reloading within half an hour is the same play. Watching again from the start after the end is a
 *    new one.
 *  - "Seen" is how much of the video was really watched: skipping ahead does not count.
 *  - Notes go to the Viewing Room's own counter (data-to), which accepts them and shows nothing.
 *
 * Privacy (the same choice as consent.js): someone who declined, or whose browser asks not to be
 * tracked, is not counted. In Europe nothing is counted before "Accept", and no visitor number is ever
 * made. Elsewhere a random number in this browser tells "one person twice" from "two people". There
 * are no names, no cookies and no fingerprinting.
 */
(function () {
  'use strict';
  var me = document.currentScript, TO = me && me.getAttribute('data-to');
  if (!TO || window.ndViewing) return; // never listen twice
  window.ndViewing = true;
  var START = 3, SAME = 30 * 60 * 1000, FINISHED = 0.9;

  // ── May this visit be counted, and may it have a number? ──
  function european() {
    try { return /^Europe\/|^(Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Asia\/(Nicosia|Famagusta)|Arctic\/Longyearbyen)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) { return true; }
  }
  function choice() { var m = document.cookie.match(/(?:^|;\s*)nd_consent=(granted|denied)/); return m ? m[1] : null; }
  function may() { return !navigator.globalPrivacyControl && navigator.doNotTrack !== '1' && (choice() === 'granted' || (choice() === null && !european())); }
  function hex() { var b = new Uint8Array(16), s = ''; crypto.getRandomValues(b); for (var i = 0; i < 16; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16); return s; }
  function stored(where, key) { try { var s = window[where], v = s.getItem(key); if (!/^[0-9a-f]{32}$/.test(v || '')) { v = hex(); s.setItem(key, v); } return v; } catch (e) { return null; } }
  function forget() { try { localStorage.removeItem('nd_viewer'); sessionStorage.removeItem('nd_viewing_session'); } catch (e) { /* nothing kept */ } }
  if (!may() || european()) forget();

  // ── One video ──
  // player: { time(), length(), rate() }; the player's own events call playing(), paused() and ended().
  function Watch(id, player) {
    var KEY = 'nd_play:' + id;
    var play = null, watched = 0, seen = {}, count = 0, told = {}, on = false, over = false, pausedOnce = false, clock = null, lastAt = 0, lastTime = 0, sentAt = 0;
    function length() { var d = player.length(); return isFinite(d) && d > 0 ? d : 0; }
    function share() { var d = length(); return d ? Math.min(1, count / Math.max(1, Math.floor(d))) : 0; }
    function keep() { if (!play || european()) return; try { sessionStorage.setItem(KEY, JSON.stringify({ p: play, w: watched, s: Object.keys(seen).map(Number), t: Object.keys(told), at: Date.now() })); } catch (e) { /* a reload will be a new play */ } }
    function send(event) {
      if (!play || !may()) return;
      var note = { v: id, p: play, e: event, w: Math.round(watched * 10) / 10, r: Math.round(share() * 1000) / 1000, d: Math.round(length() * 10) / 10 };
      if (event === 'play' && !european()) { note.n = stored('localStorage', 'nd_viewer'); note.s = stored('sessionStorage', 'nd_viewing_session'); }
      var body = JSON.stringify(note);
      sentAt = Date.now(); keep();
      try { if (navigator.sendBeacon && navigator.sendBeacon(TO, body)) return; } catch (e) { /* try the other way */ }
      try { fetch(TO, { method: 'POST', body: body, keepalive: true, mode: 'cors', credentials: 'omit' }).catch(function () {}); } catch (e) { /* counting never gets in the way */ }
    }
    function fresh() { play = null; watched = 0; seen = {}; count = 0; told = {}; over = false; pausedOnce = false; try { sessionStorage.removeItem(KEY); } catch (e) { /* fine */ } }
    function again() { // the same play, after a reload
      try {
        var k = JSON.parse(sessionStorage.getItem(KEY) || 'null');
        if (!k || Date.now() - k.at > SAME || k.t.indexOf('end') >= 0) return;
        play = k.p; watched = k.w; k.s.forEach(function (x) { seen[x] = 1; }); count = k.s.length; k.t.forEach(function (x) { told[x] = 1; });
      } catch (e) { /* begin afresh */ }
    }
    function tick() {
      var now = performance.now(), t = player.time(), real = (now - lastAt) / 1000, moved = t - lastTime;
      lastAt = now; lastTime = t;
      if (moved <= 0 || moved > real * Math.max(1, player.rate()) + 1.5) return; // standing still, or a jump
      watched += Math.min(real, moved / Math.max(0.25, player.rate()) + 0.5);
      for (var s = Math.floor(t - moved); s <= Math.floor(t); s++) if (s >= 0 && !seen[s] && s < Math.max(1, Math.floor(length() || Infinity))) { seen[s] = 1; count++; }
      if (!play && (watched >= START || share() >= FINISHED)) { play = hex(); send('play'); }
      if (!play) return;
      [25, 50, 75].forEach(function (q) { if (!told[q] && share() >= q / 100) { told[q] = 1; send(String(q)); } });
      if (!told.end && share() >= FINISHED) { told.end = 1; send('end'); }
      else if (Date.now() - sentAt > 30000) keep();
    }
    var api = {
      playing: function () {
        if (on) return;
        if (over && player.time() < Math.max(3, length() * 0.1)) fresh();
        on = true; lastAt = performance.now(); lastTime = player.time();
        if (play && pausedOnce) send('resume');
        clock = setInterval(tick, 500);
      },
      paused: function () { if (!on) return; tick(); on = false; clearInterval(clock); if (play && !told.end) { pausedOnce = true; send('pause'); } else keep(); },
      ended: function () { if (on) { tick(); on = false; clearInterval(clock); } if (play) send('leave'); over = true; try { sessionStorage.removeItem(KEY); } catch (e) { /* fine */ } },
      leaving: function () { if (on) tick(); if (play && !over) send('leave'); }
    };
    if (may()) again();
    all.push(api);
    return api;
  }
  var all = [];
  // Phones often close a page without another word: say how far it got whenever it goes out of sight.
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') all.forEach(function (w) { w.leaving(); }); });
  window.addEventListener('pagehide', function () { all.forEach(function (w) { w.leaving(); }); });

  // ── Videos on this website ──
  function own(v) {
    if (v.ndWatched) return; v.ndWatched = true;
    var src = v.getAttribute('src') || (v.querySelector('source') || { getAttribute: function () { return ''; } }).getAttribute('src');
    if (!src) return;
    var base = me.getAttribute('data-base') || '/', path = new URL(src, location.href).pathname;
    var w = Watch('/' + path.slice(base.length), { time: function () { return v.currentTime; }, length: function () { return v.duration; }, rate: function () { return v.playbackRate; } });
    v.addEventListener('playing', w.playing);
    v.addEventListener('pause', w.paused);
    v.addEventListener('ended', w.ended);
  }

  // ── YouTube and Vimeo players, through their official player tools (loaded only when one comes near) ──
  var tools = {};
  function tool(src, ready) {
    if (!tools[src]) tools[src] = new Promise(function (yes) { ready(yes); var s = document.createElement('script'); s.src = src; s.async = true; document.head.appendChild(s); });
    return tools[src];
  }
  // YouTube's player tells the page what it is doing, but only the first tool to attach gets an answer,
  // and Google Tag Manager is often first. So: listen to the player's own messages, whoever woke it, and
  // wake it with YouTube's official tool only if it is still silent after a moment.
  function youtube(f, id) {
    var time = 0, long = 0, rate = 1, heard = false;
    var w = Watch('youtube:' + id, { time: function () { return time; }, length: function () { return long; }, rate: function () { return rate; } });
    window.addEventListener('message', function (e) {
      if (e.source !== f.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
      var m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; }
      if (!m || !m.event) return;
      heard = true;
      var i = m.event === 'onStateChange' ? { playerState: m.info } : /^(initial|info)Delivery$/.test(m.event) && m.info || {};
      if (isFinite(i.duration) && i.duration > 0) long = +i.duration;
      if (isFinite(i.playbackRate) && i.playbackRate > 0) rate = +i.playbackRate;
      if (typeof i.currentTime === 'number') time = i.currentTime;
      if (i.playerState === 1) w.playing(); else if (i.playerState === 2) w.paused(); else if (i.playerState === 0) w.ended();
    });
    return function () {
      setTimeout(function () {
        if (heard) return;
        tool('https://www.youtube.com/iframe_api', function (yes) { var before = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = function () { if (before) before(); yes(); }; if (window.YT && window.YT.Player) yes(); }).then(function () { if (!heard) new window.YT.Player(f); });
      }, 3000);
    };
  }
  function vimeo(f, id) {
    tool('https://player.vimeo.com/api/player.js', function (yes) { var t = setInterval(function () { if (window.Vimeo && window.Vimeo.Player) { clearInterval(t); yes(); } }, 200); }).then(function () {
      var p = new window.Vimeo.Player(f), time = 0, long = 0, rate = 1;
      var w = Watch('vimeo:' + id, { time: function () { return time; }, length: function () { return long; }, rate: function () { return rate; } });
      p.on('timeupdate', function (d) { time = d.seconds; long = d.duration; });
      p.on('playbackratechange', function (d) { rate = d.playbackRate; });
      p.on('play', function (d) { time = d.seconds; long = d.duration; w.playing(); });
      p.on('pause', w.paused); p.on('ended', w.ended);
    });
  }
  function begin() {
    if (!may()) return;
    document.querySelectorAll('video').forEach(own);
    var near = window.IntersectionObserver ? new IntersectionObserver(function (list) { list.forEach(function (x) { if (x.isIntersecting) { near.unobserve(x.target); x.target.ndGo(); } }); }, { rootMargin: '400px' }) : null;
    document.querySelectorAll('iframe').forEach(function (f) {
      if (f.ndWatched) return;
      var y = f.src.match(/^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/), m = f.src.match(/^https:\/\/player\.vimeo\.com\/video\/(\d+)/);
      if (!y && !m) return;
      f.ndWatched = true;
      f.ndGo = y ? youtube(f, y[1]) : function () { vimeo(f, m[1]); };
      if (near) near.observe(f); else f.ndGo();
    });
  }
  begin();
  // someone who chooses while on the page is taken at their word at once
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-ndc]')) setTimeout(function () { if (may()) begin(); else forget(); }, 50); });
})();
