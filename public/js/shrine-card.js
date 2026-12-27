// ─────────────────────────────────────────────────────────────
// THE SHRINE OF THE OLD ONES — prayer cards to keep.
//
// Draws a prayer onto <canvas> as PNG images: her parchment, the prayer's own photograph (or the
// altar), and every word of the prayer. Made in the visitor's browser; nothing is uploaded.
//   One long scroll — 1080 wide, as tall as the prayer needs.
//   A set of cards  — 1080 × 1350 each: a cover, then the verses, never shrunk to fit.
// Saving works as in the Tarot Room (tarot-save.js): the share sheet on iPhone and iPad ("Save
// Image"), a download everywhere else. The panel is in src/shrine.mjs.
// ─────────────────────────────────────────────────────────────
(function () {
  'use strict';
  var me = document.currentScript, store = document.getElementById('shrine-prayers'), dlg = document.querySelector('.sh-relic');
  if (!me || !store || !dlg || !document.createElement('canvas').getContext) return;
  var prayers = JSON.parse(store.textContent);

  // ── drawing ──
  var W = 1080, H = 1350, M = 120, COL = W - 2 * M, TALLEST = 15000; // iPhones refuse larger images
  var INK = '#24170d', SOFT = '#4a3320', RED = '#6e1d1a', LINE = 'rgba(90, 56, 22, .45)';
  var BLACK = '"Grenze Gotisch", Georgia, serif', SERIF = '"IM Fell", "Iowan Old Style", Palatino, Georgia, serif', SC = '"IM Fell SC", "IM Fell", Georgia, serif', MONO = 'ui-monospace, Menlo, Consolas, monospace';
  var pen = document.createElement('canvas').getContext('2d');

  function picture(src) {
    return new Promise(function (ok) {
      var i = new Image();
      i.onload = function () { ok(i.naturalWidth ? i : null); };
      i.onerror = function () { ok(null); };
      i.src = src;
    });
  }
  var ready = null;
  function assets() {
    if (!ready) {
      var fonts = document.fonts && document.fonts.load ? Promise.all(['500 90px "Grenze Gotisch"', '38px "IM Fell"', 'italic 38px "IM Fell"', '32px "IM Fell SC"'].map(function (f) { return document.fonts.load(f).catch(function () {}); })) : Promise.resolve();
      ready = Promise.all([picture(me.dataset.parchment), picture(me.dataset.signature), Promise.race([fonts, new Promise(function (r) { setTimeout(r, 6000); })])]);
    }
    return ready;
  }
  // Her line breaks are kept; a line too long for the card wraps on words.
  function wrap(text, font, max) {
    pen.font = font;
    var out = [];
    function fill(all, width) {
      var rows = [], line = '';
      all.forEach(function (w) {
        var next = line ? line + ' ' + w : w;
        if (line && pen.measureText(next).width > width) { rows.push(line); line = w; } else line = next;
      });
      return rows.concat(line);
    }
    text.split('\n').forEach(function (row) {
      var all = row.split(/\s+/).filter(Boolean), rows = fill(all, max);
      // the same number of lines, evened out, so no word is left alone at the end
      for (var width = max; rows.length > 1 && width > max * 0.45; width -= 20) { var t = fill(all, width); if (t.length > rows.length || t.some(function (r) { return pen.measureText(r).width > max; })) break; rows = t; }
      out = out.concat(rows);
    });
    return out;
  }
  // A run of centred lines: { h, draw(ctx, y) }
  function words(text, font, size, lead, colour, after) {
    var rows = wrap(text, font, COL);
    return { rows: rows, h: rows.length * lead + (after || 0), lead: lead, draw: function (c, y) {
      c.font = font; c.fillStyle = colour; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      rows.forEach(function (r, i) { c.fillText(r, W / 2, y + i * lead + size); });
    } };
  }
  function rule(after) {
    return { h: 30 + after, draw: function (c, y) {
      c.strokeStyle = LINE; c.fillStyle = LINE; c.lineWidth = 2; y += 15;
      c.beginPath(); c.moveTo(W / 2 - 190, y); c.lineTo(W / 2 - 24, y); c.moveTo(W / 2 + 24, y); c.lineTo(W / 2 + 190, y); c.stroke();
      c.save(); c.translate(W / 2, y); c.rotate(Math.PI / 4); c.fillRect(-7, -7, 14, 14); c.restore();
    } };
  }
  function photo(img, p, tallest) {
    var k = Math.min(COL / p.w, tallest / p.h), w = p.w * k, h = p.h * k; // always the whole photograph
    return { h: h + 56, draw: function (c, y) {
      c.save(); c.shadowColor = 'rgba(50, 28, 10, .5)'; c.shadowBlur = 34; c.shadowOffsetY = 10; c.fillStyle = '#f1e3c1'; c.fillRect((W - w) / 2 - 12, y, w + 24, h + 24); c.restore();
      c.drawImage(img, (W - w) / 2, y + 12, w, h);
    } };
  }
  function heading(p) {
    var size = p.title.length > 34 ? 82 : 98;
    var out = [words(p.title, '500 ' + size + 'px ' + BLACK, size * 0.86, size, INK, 22)];
    if (p.subtitle) out.push(words(p.subtitle, 'italic 37px ' + SERIF, 36, 50, SOFT, 14));
    if (p.dedication) out.push(words(p.dedication, '34px ' + SERIF, 33, 46, SOFT, 10));
    out.push(rule(18));
    if (p.deities.length) out.push(words(p.deities.join(' · '), '36px ' + SC, 35, 50, RED, 0));
    return out;
  }
  var BODY = '39px ' + SERIF, LEAD = 58, GAP = 40;
  function verses(p) {
    var out = p.text.trim().split(/\n\s*\n/).map(function (v) { return words(v, BODY, 40, LEAD, INK, GAP); });
    if (p.closing) out.push(words(p.closing, 'italic 38px ' + SERIF, 39, 54, SOFT, GAP));
    return out;
  }
  var sum = function (list) { return list.reduce(function (n, b) { return n + b.h; }, 0); };

  function sheet(h, tile, sign, list, top, foot) {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = Math.round(h); h = cv.height;
    var c = cv.getContext('2d');
    c.fillStyle = '#e4cfa2'; c.fillRect(0, 0, W, h);
    if (tile) for (var y = 0; y < h; y += tile.naturalHeight) for (var x = 0; x < W; x += tile.naturalWidth) c.drawImage(tile, x, y);
    // weathered edges: light and shadow only
    [[0, 0, 130, 0], [W, 0, W - 130, 0], [0, 0, 0, 130], [0, h, 0, h - 130]].forEach(function (e) {
      var g = c.createLinearGradient(e[0], e[1], e[2], e[3]); g.addColorStop(0, 'rgba(96, 54, 20, .5)'); g.addColorStop(1, 'rgba(96, 54, 20, 0)'); c.fillStyle = g; c.fillRect(0, 0, W, h);
    });
    c.strokeStyle = 'rgba(90, 56, 22, .5)'; c.lineWidth = 2; c.strokeRect(38, 38, W - 76, h - 76);
    c.strokeStyle = 'rgba(90, 56, 22, .28)'; c.strokeRect(47, 47, W - 94, h - 94);
    list.forEach(function (b) { b.draw(c, top); top += b.h; });
    if (sign) { var sw = 120, sh = sw * sign.naturalHeight / sign.naturalWidth; tint(c, sign, W / 2 - sw / 2, h - 122 - sh, sw, sh); }
    c.font = '22px ' + MONO; c.fillStyle = SOFT; c.textAlign = 'center'; c.fillText(foot, W / 2, h - 80);
    return cv;
  }
  // her signature, in the prayer's own ink
  function tint(c, img, x, y, w, h) {
    var t = document.createElement('canvas'), k = 3; t.width = w * k; t.height = h * k;
    var q = t.getContext('2d'); q.drawImage(img, 0, 0, t.width, t.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = INK; q.fillRect(0, 0, t.width, t.height);
    c.drawImage(t, x, y, w, h);
  }
  var FOOT = 230; // room kept for the signature and the address

  function draw(p, shape) {
    return Promise.all([assets(), picture(p.photo)]).then(function (got) {
      var tile = got[0][0], sign = got[0][1], img = got[1], at = 'noladrift.com/shrine', out = [];
      if (shape === 'scroll') {
        var all = (img ? [photo(img, p, 900)] : []).concat(heading(p), [{ h: 56, draw: function () {} }], verses(p)), h = 104 + sum(all) + FOOT;
        if (h <= TALLEST) return [sheet(h, tile, sign, all, 104, at)];
      }
      var room = H - 110 - FOOT, head = heading(p), cover = (img ? [photo(img, p, Math.max(240, room - sum(head) - 56))] : []).concat(head);
      out.push(cover);
      // verses kept whole; only one taller than a whole card is divided, between its lines
      var parts = [];
      verses(p).forEach(function (v) {
        var most = Math.floor(room / v.lead);
        if (v.rows.length <= most) return parts.push(v);
        for (var i = 0; i < v.rows.length; i += most) parts.push(words(v.rows.slice(i, i + most).join('\n'), BODY, 40, LEAD, INK, GAP));
      });
      var pg = [];
      parts.forEach(function (v) { if (pg.length && sum(pg) + v.h - GAP > room) { out.push(pg); pg = []; } pg.push(v); });
      if (pg.length) out.push(pg);
      return out.map(function (list, i) { return sheet(H, tile, sign, list, 110 + Math.max(0, (room - sum(list) + (i ? GAP : 0)) / 2), at + '  ·  ' + (i + 1) + ' of ' + out.length); });
    }).then(function (list) {
      return Promise.all(list.map(function (cv, i) {
        return new Promise(function (ok, no) {
          cv.toBlob(function (b) { if (!b) return no(new Error('no image')); ok({ blob: b, width: cv.width, height: cv.height, name: 'nola-drift-' + p.slug + (list.length > 1 ? '-' + (i + 1) + '-of-' + list.length : '') + '.png', url: URL.createObjectURL(b) }); }, 'image/png');
        });
      }));
    });
  }

  // ── the panel ──
  var $ = function (s) { return dlg.querySelector(s); };
  var stage = $('.relic-stage'), list = $('.relic-pages'), wait = $('.relic-wait'), status = $('.relic-status'), hold = $('.relic-hold'), save = $('[data-relic="save"]');
  var ua = navigator.userAgent || '', ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var prayer = null, made = null, turn = 0, opener = null;
  save.textContent = ios ? 'Save to Photos' : 'Download';

  function clear() { if (made) made.forEach(function (m) { URL.revokeObjectURL(m.url); }); made = null; list.innerHTML = ''; hold.hidden = true; hold.innerHTML = ''; }
  function show() {
    var my = ++turn, shape = $('input[name="sh-shape"]:checked').value;
    clear(); save.disabled = true; status.textContent = ''; status.classList.remove('is-error');
    stage.setAttribute('aria-busy', 'true'); stage.classList.remove('is-revealed'); wait.hidden = false; wait.textContent = 'Drawing your card…';
    draw(prayer, shape).then(function (m) {
      if (my !== turn) { m.forEach(function (x) { URL.revokeObjectURL(x.url); }); return; }
      made = m;
      m.forEach(function (x, i) {
        var li = document.createElement('li'), img = new Image();
        img.src = x.url; img.width = x.width; img.height = x.height;
        img.alt = 'Prayer card: ' + prayer.title + (m.length > 1 ? ', ' + (i + 1) + ' of ' + m.length : '');
        li.append(img);
        if (m.length > 1) { var n = document.createElement('span'); n.className = 'mono'; n.textContent = (i + 1) + ' / ' + m.length; li.append(n); }
        list.append(li);
      });
      list.scrollLeft = 0; wait.hidden = true; stage.setAttribute('aria-busy', 'false'); save.disabled = false;
      requestAnimationFrame(function () { stage.classList.add('is-revealed'); });
      status.textContent = m.length > 1 ? 'Ready: ' + m.length + ' images. Swipe the preview to see them all.' : 'Ready to keep.';
    }).catch(function (e) {
      if (my !== turn) return;
      console.warn('prayer card:', e);
      wait.textContent = 'The card could not be drawn in this browser.'; stage.setAttribute('aria-busy', 'false');
      status.textContent = 'Sorry, nothing was saved. Another browser may be able to make it.'; status.classList.add('is-error');
    });
  }
  function kept() { (window.dataLayer = window.dataLayer || []).push({ event: 'nd_download', download_site: 'noladrift.com', download_item: 'prayer-card', download_tool: 'the-shrine', file_extension: 'png' }); }
  function byHand() {
    hold.innerHTML = '<p>Press and hold ' + (made.length > 1 ? 'each image' : 'the image') + ' in the preview, then tap “Save to Photos”.</p>';
    hold.hidden = false; hold.scrollIntoView({ block: 'nearest' }); kept();
  }
  save.addEventListener('click', function () {
    if (!made) return;
    if (ios) {
      var files = [];
      try { files = made.map(function (m) { return new File([m.blob], m.name, { type: 'image/png' }); }); } catch (e) { /* older iOS */ }
      if (!files.length || !navigator.canShare || !navigator.canShare({ files: files })) return byHand();
      navigator.share({ files: files }).then(function () { status.textContent = 'Done. If you chose “Save Image”, it is in Photos.'; kept(); })
        .catch(function (e) { if (e && e.name === 'AbortError') status.textContent = 'Not saved. It is still here whenever you’re ready.'; else byHand(); });
      return;
    }
    made.forEach(function (m, i) {
      setTimeout(function () {
        var a = document.createElement('a'); a.href = m.url; a.download = m.name; a.dataset.ndItem = 'prayer-card'; a.hidden = true;
        document.body.append(a); a.click(); a.remove();
      }, i * 450);
    });
    status.textContent = made.length > 1 ? 'Downloading ' + made.length + ' images. If your browser asks, allow multiple downloads.' : 'Downloading the card.';
  });
  dlg.addEventListener('change', function (e) { if (e.target.name === 'sh-shape') show(); });
  dlg.addEventListener('click', function (e) {
    if (e.target.closest('[data-relic="back"]')) return dlg.close();
    if (e.target !== dlg) return;
    var r = dlg.getBoundingClientRect(); // a tap outside the panel
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
  });
  dlg.addEventListener('close', function () { turn++; clear(); if (opener) opener.focus({ preventScroll: true }); });
  if (typeof dlg.showModal !== 'function') return;
  document.querySelectorAll('[data-prayer-card]').forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      prayer = prayers.find(function (p) { return p.id === b.dataset.prayerCard; });
      if (!prayer) return;
      opener = b; dlg.showModal(); dlg.scrollTop = 0; show();
    });
  });
})();
