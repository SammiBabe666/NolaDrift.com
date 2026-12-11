// ─────────────────────────────────────────────────────────────
// THE TAROT ROOM — reading cards (the renderer).
//
// Draws a finished reading onto <canvas> as PNG images. Nothing is uploaded and
// nothing is stored: the images are made in the visitor's browser from a frozen
// snapshot of the reading (see tarot.js), never by drawing cards again.
//
//   NDTarotCard.render(snapshot, { edition, format, base }) → Promise<[{ blob, width, height, name }]>
//
// Editions:  'midnight' — I · The Midnight Oracle (a sibling of the Daily Drift cards)
//            'archive'  — II · The Forgotten Archive (parchment, ink, degraded card art)
// Formats:   'portrait' — 1080 × 1350 (4:5): an overview page, then one page per card
//                         (a one-card reading is a single page)
//            'story'    — 1080 × 1920 (9:16): the whole reading on one image
// Pages never shrink text below a readable size; a page that cannot hold its text
// grows taller instead, and no card is ever left out.
//
// The UI that uses this lives in tarot-save.js.
// ─────────────────────────────────────────────────────────────
(function (root) {
  'use strict';

  var W = 1080;
  var COL_X = 120, COL_W = W - 240;          // main text column
  var SIZES = { portrait: 1350, story: 1920 };
  var CARD_RATIO = 513 / 300;                // the deck's card images

  var FONT = {
    black: '"Grenze Gotisch", "UnifrakturCook", Georgia, serif',
    serif: '"IM Fell", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    sc: '"IM Fell SC", "IM Fell", Georgia, serif',
    mono: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'
  };

  var EDITIONS = {
    midnight: {
      id: 'midnight', name: 'The Midnight Oracle', numeral: 'I',
      title: '#eeebf4', strong: '#eeebf4', body: '#cfccd8', dim: '#a29eae', accent: '#b3a6c9',
      rule: 'rgba(207, 204, 216, .18)', box: 'rgba(207, 204, 216, .22)', label: 'mono', distress: 0.16,
      ground: '#09080c'
    },
    archive: {
      id: 'archive', name: 'The Forgotten Archive', numeral: 'II',
      title: '#24170d', strong: '#2a1b10', body: '#3a2a1b', dim: '#5f4930', accent: '#6f4b1f',
      rule: 'rgba(58, 38, 18, .38)', box: 'rgba(58, 38, 18, .42)', label: 'sc', distress: 0.42,
      ground: '#d9c193'
    }
  };

  var ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx', 'xxi', 'xxii'];
  var roman = function (n) { return ROMAN[n - 1] || String(n); };
  var theOf = function (pos) { return /^the\s/i.test(pos) ? pos : 'the ' + pos; }; // "the past"; "the message" stays as is
  var cap = function (s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };

  // ── small utilities ──────────────────────────────────────

  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var s = hash(String(seed)) || 1; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function css(f) { return (f.style === 'italic' ? 'italic ' : '') + (f.weight ? f.weight + ' ' : '') + f.size + 'px ' + FONT[f.fam]; }

  // Break text into lines no wider than maxW (keeps the writer's own line breaks,
  // hard-breaks a single word wider than the line, so nothing ever runs off the card).
  function wrap(ctx, text, maxW, font) {
    ctx.font = css(font);
    var m = function (t) { return ctx.measureText(t).width; };
    var out = [];
    String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n').forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { out.push(''); return; }
      var line = '';
      words.forEach(function (w) {
        while (m(w) > maxW) {
          var i = w.length - 1;
          while (i > 1 && m(w.slice(0, i) + '-') > maxW) i--;
          if (line) { out.push(line); line = ''; }
          out.push(w.slice(0, i) + '-'); w = w.slice(i);
        }
        var next = line ? line + ' ' + w : w;
        if (!line || m(next) <= maxW) line = next; else { out.push(line); line = w; }
      });
      if (line) out.push(line);
    });
    return out;
  }

  // Letter-spaced line, centred on x (or starting at x when align is 'left').
  function spaced(ctx, text, x, y, spacing, align) {
    var chars = Array.from(text), widths = chars.map(function (c) { return ctx.measureText(c).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + spacing * (chars.length - 1);
    var cx = align === 'left' ? x : x - total / 2;
    var keep = ctx.textAlign; ctx.textAlign = 'left';
    chars.forEach(function (c, i) { ctx.fillText(c, cx, y); cx += widths[i] + spacing; });
    ctx.textAlign = keep;
    return total;
  }
  function spacedWidth(ctx, text, spacing) { var w = 0; Array.from(text).forEach(function (c) { w += ctx.measureText(c).width; }); return w + spacing * (Array.from(text).length - 1); }

  // A small uppercase, letter-spaced label in the edition's label face.
  function labelFont(t, size) { return t.label === 'mono' ? { fam: 'mono', size: size, weight: 600 } : { fam: 'sc', size: Math.round(size * 1.24) }; }
  function labelText(t, s) { return t.label === 'mono' ? String(s).toUpperCase() : String(s).toLowerCase(); }
  // Labels can be long ("I · PAST — THE KING OF PENTACLES, REVERSED"): wrap them on words.
  function labelLines(ctx, t, text, size, spacing, maxW) {
    ctx.font = css(labelFont(t, size));
    var words = labelText(t, text).split(' '), lines = [], line = '';
    words.forEach(function (w) { var n = line ? line + ' ' + w : w; if (!line || spacedWidth(ctx, n, spacing) <= maxW) line = n; else { lines.push(line); line = w; } });
    if (line) lines.push(line);
    return lines;
  }

  // ── assets ───────────────────────────────────────────────

  function loadImage(src) {
    return new Promise(function (resolve) {
      if (!src) return resolve(null);
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () { (img.decode ? img.decode().catch(function () {}) : Promise.resolve()).then(function () { resolve(img.naturalWidth ? img : null); }); };
      img.onerror = function () { resolve(null); }; // a card without its picture is still drawn, by name
      img.src = src;
    });
  }

  var fontsPromise = null;
  function fontsReady() {
    if (fontsPromise) return fontsPromise;
    if (!document.fonts || !document.fonts.load) return (fontsPromise = Promise.resolve(true));
    var want = ['84px "Grenze Gotisch"', '30px "IM Fell"', 'italic 30px "IM Fell"', '26px "IM Fell SC"'];
    var all = Promise.all(want.map(function (f) { return document.fonts.load(f).catch(function () { return []; }); }))
      .then(function () { return want.every(function (f) { try { return document.fonts.check(f); } catch (e) { return true; } }); });
    // Fonts normally arrive well within this; if not, the card still draws in the fallback serif.
    fontsPromise = Promise.race([all, new Promise(function (r) { setTimeout(function () { r(false); }, 6000); })]);
    return fontsPromise;
  }

  // The site's moth (src/lib.mjs, original artwork), as canvas paths.
  var MOTH = [
    ['M60 18c-3-6-7-9-10-8 2 1 5 4 7 9z', 0.7], ['M60 18c3-6 7-9 10-8-2 1-5 4-7 9z', 0.7],
    ['M57 26C44 8 18 2 6 8c-5 3-3 12 4 20 8 9 22 14 36 13 7-1 11-6 11-15z', 0.92], ['M63 26C76 8 102 2 114 8c5 3 3 12-4 20-8 9-22 14-36 13-7-1-11-6-11-15z', 0.92],
    ['M57 40c-12 1-26 8-31 18-3 7 1 13 8 12 10-1 20-12 24-24z', 0.75], ['M63 40c12 1 26 8 31 18 3 7-1 13-8 12-10-1-20-12-24-24z', 0.75]
  ];
  function moth(ctx, cx, y, w, color, cut) {
    var s = w / 120;
    ctx.save(); ctx.translate(cx - w / 2, y); ctx.scale(s, s); ctx.fillStyle = color;
    MOTH.forEach(function (p) { ctx.globalAlpha = p[1]; ctx.fill(new Path2D(p[0])); });
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.ellipse(60, 38, 3.2, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = cut; ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
    ctx.beginPath(); [[32, 22, 6], [88, 22, 6], [32, 22, 2], [88, 22, 2]].forEach(function (c) { ctx.moveTo(c[0] + c[2], c[1]); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); }); ctx.stroke();
    ctx.stroke(new Path2D('M14 14c12 2 26 8 38 16M106 14c-12 2-26 8-38 16M30 60c6-6 14-10 24-14M90 60c-6-6-14-10-24-14'));
    ctx.restore();
  }

  function crescent(ctx, cx, cy, r, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.38, Math.PI * 1.62, false);
    ctx.arc(cx + r * 0.42, cy - r * 0.08, r * 0.86, Math.PI * 1.45, Math.PI * 0.55, true);
    ctx.closePath(); ctx.stroke(); ctx.restore();
  }

  // Fine divider with a diamond and two points (as on the Daily Drift cards).
  function ornament(ctx, y, color, half) {
    half = half || 150;
    var cx = W / 2;
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.globalAlpha = 0.72; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - half, y); ctx.lineTo(cx - 22, y); ctx.moveTo(cx + 22, y); ctx.lineTo(cx + half, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, y - 9); ctx.lineTo(cx + 9, y); ctx.lineTo(cx, y + 9); ctx.lineTo(cx - 9, y); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - half - 10, y, 2.5, 0, Math.PI * 2); ctx.arc(cx + half + 10, y, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Text drawn, then worn away in places: the distressed blackletter of the references.
  function distressed(ctx, text, cx, y, font, color, amount, seed) {
    ctx.font = css(font);
    var w = Math.ceil(ctx.measureText(text).width) + 40, h = Math.ceil(font.size * 1.5);
    var c = canvas(w, h), x = c.getContext('2d');
    x.font = css(font); x.textBaseline = 'top'; x.textAlign = 'center'; x.fillStyle = color;
    x.fillText(text, w / 2, Math.round(font.size * 0.12));
    if (amount > 0) {
      var r = rng(seed + text);
      x.globalCompositeOperation = 'destination-out';
      var n = Math.round(w * h / 90 * amount);
      for (var i = 0; i < n; i++) { x.globalAlpha = 0.5 + r() * 0.5; x.fillRect(r() * w, r() * h, 1 + r() * 3.2, 0.8 + r() * 1.6); }
      x.globalAlpha = 0.85; x.lineWidth = 1;
      for (var k = 0; k < Math.round(6 * amount * 4); k++) { var yy = r() * h, xx = r() * w; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 10 + r() * 40, yy + (r() - 0.5) * 3); x.stroke(); }
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    }
    ctx.drawImage(c, Math.round(cx - w / 2), Math.round(y - font.size * 0.12));
  }

  // The supplied "Nola Drift" lettering, recoloured for the edition.
  function signature(ctx, img, cx, y, w, color) {
    if (!img) { distressed(ctx, 'Nola Drift', cx, y, { fam: 'black', size: 54 }, color, 0.3, 'sig'); return 64; }
    var h = Math.round(w * img.naturalHeight / img.naturalWidth);
    var c = canvas(w, h), x = c.getContext('2d');
    x.drawImage(img, 0, 0, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, w, h);
    ctx.drawImage(c, Math.round(cx - w / 2), y);
    return h;
  }

  // ── grounds and frames ───────────────────────────────────

  function groundMidnight(ctx, H, seed) {
    var cx = W / 2;
    ctx.fillStyle = '#09080c'; ctx.fillRect(0, 0, W, H);
    var g = ctx.createRadialGradient(cx, -120, 40, cx, -120, 900);
    g.addColorStop(0, 'rgba(58, 43, 86, .55)'); g.addColorStop(1, 'rgba(58, 43, 86, 0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(W, H, 20, W, H, 820);
    g.addColorStop(0, 'rgba(18, 24, 51, .6)'); g.addColorStop(1, 'rgba(18, 24, 51, 0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var r = rng(seed + 'stars');
    ctx.save(); ctx.fillStyle = '#cfccd8';
    for (var i = 0; i < 46; i++) { ctx.globalAlpha = 0.08 + r() * 0.22; ctx.beginPath(); ctx.arc(70 + r() * (W - 140), 70 + r() * 240, 0.6 + r() * 1.3, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    grain(ctx, 0, 0, W, H, 7, seed);
  }

  function frameMidnight(ctx, H, accent) {
    ctx.save();
    ctx.strokeStyle = 'rgba(207, 204, 216, .26)'; ctx.lineWidth = 2; ctx.strokeRect(44, 44, W - 88, H - 88);
    ctx.strokeStyle = 'rgba(207, 204, 216, .10)'; ctx.lineWidth = 1; ctx.strokeRect(58, 58, W - 116, H - 116);
    ctx.strokeStyle = accent; ctx.lineWidth = 1.5;
    [[58, 58, 0], [W - 58, 58, 0.5], [W - 58, H - 58, 1], [58, H - 58, 1.5]].forEach(function (c) {
      ctx.globalAlpha = 0.65; ctx.beginPath(); ctx.arc(c[0], c[1], 22, c[2] * Math.PI, (c[2] + 0.5) * Math.PI); ctx.stroke();
      ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(c[0], c[1], 30, c[2] * Math.PI, (c[2] + 0.5) * Math.PI); ctx.stroke();
    });
    ctx.restore();
  }

  // A sheet of aged parchment with weathered edges, foxing and paper grain (drawn, not a photo).
  function groundArchive(ctx, H, seed) {
    var r = rng(seed + 'paper');
    ctx.fillStyle = '#120d09'; ctx.fillRect(0, 0, W, H);
    var edge = new Path2D(), m = 20, step = 14, pts = [], x, y;
    var jag = function () { var b = r() < 0.06 ? 8 + r() * 12 : 0; return r() * 7 + b; };
    for (x = m; x <= W - m; x += step) pts.push([x, m + jag()]);
    for (y = m; y <= H - m; y += step) pts.push([W - m - jag(), y]);
    for (x = W - m; x >= m; x -= step) pts.push([x, H - m - jag()]);
    for (y = H - m; y >= m; y -= step) pts.push([m + jag(), y]);
    pts.forEach(function (p, i) { if (i) edge.lineTo(p[0], p[1]); else edge.moveTo(p[0], p[1]); }); edge.closePath();
    ctx.save(); ctx.clip(edge);
    var g = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H / 2, Math.max(W, H) * 0.72);
    g.addColorStop(0, '#e9d7ae'); g.addColorStop(0.55, '#dcc290'); g.addColorStop(1, '#b98d55');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 70; i++) { // stains
      var bx = r() * W, by = r() * H, br = 40 + r() * 220, sg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      sg.addColorStop(0, 'rgba(140, 92, 40, ' + (0.03 + r() * 0.07).toFixed(3) + ')'); sg.addColorStop(1, 'rgba(140, 92, 40, 0)');
      ctx.fillStyle = sg; ctx.fillRect(bx - br, by - br, br * 2, br * 2);
    }
    for (i = 0; i < 34; i++) { // foxing
      ctx.fillStyle = 'rgba(115, 66, 28, ' + (0.06 + r() * 0.14).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(r() * W, r() * H, 1.5 + r() * 7, 0, Math.PI * 2); ctx.fill();
    }
    grain(ctx, 0, 0, W, H, 16, seed);
    // darkened, worn edges
    ctx.lineJoin = 'round';
    [[60, 0.16], [34, 0.22], [14, 0.35]].forEach(function (s) { ctx.strokeStyle = 'rgba(92, 55, 22, ' + s[1] + ')'; ctx.lineWidth = s[0]; ctx.stroke(edge); });
    var v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.38, W / 2, H / 2, Math.max(W, H) * 0.78);
    v.addColorStop(0, 'rgba(90, 55, 20, 0)'); v.addColorStop(1, 'rgba(90, 55, 20, .38)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function frameArchive(ctx, H, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.globalAlpha = 0.62; ctx.lineWidth = 2; ctx.strokeRect(60, 60, W - 120, H - 120);
    ctx.globalAlpha = 0.38; ctx.lineWidth = 1; ctx.strokeRect(71, 71, W - 142, H - 142);
    ctx.globalAlpha = 0.7; ctx.lineWidth = 1.5;
    [[60, 60, 1, 1], [W - 60, 60, -1, 1], [W - 60, H - 60, -1, -1], [60, H - 60, 1, -1]].forEach(function (c) {
      var x = c[0], y = c[1], sx = c[2], sy = c[3];
      ctx.beginPath(); ctx.moveTo(x, y - 12 * sy); ctx.lineTo(x + 12 * sx, y); ctx.lineTo(x, y + 12 * sy); ctx.lineTo(x - 12 * sx, y); ctx.closePath();
      ctx.save(); ctx.globalAlpha = 0.9; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.arc(x + 26 * sx, y + 26 * sy, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 38, sx > 0 ? (sy > 0 ? 0 : 1.5 * Math.PI) : (sy > 0 ? 0.5 * Math.PI : Math.PI), (sx > 0 ? (sy > 0 ? 0.5 : 2) : (sy > 0 ? 1 : 1.5)) * Math.PI); ctx.stroke();
    });
    ctx.restore();
  }

  // Fine per-pixel grain over an area.
  function grain(ctx, x0, y0, w, h, amt, seed) {
    try {
      var d = ctx.getImageData(x0, y0, w, h), p = d.data, s = (hash(seed + 'grain') || 1) >>> 0;
      for (var i = 0; i < p.length; i += 4) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        var n = ((s >>> 24) / 255 - 0.5) * amt;
        p[i] += n; p[i + 1] += n; p[i + 2] += n;
      }
      ctx.putImageData(d, x0, y0);
    } catch (e) { /* texture is decoration only */ }
  }

  // ── card art ─────────────────────────────────────────────

  // The archival treatment: the real card art, pixelated, posterised into the
  // reference's muted violet, dusty rose and grey-green, with a little damage.
  // The figure and its orientation stay readable; the name is always set in type beside it.
  var ARCHIVE_PAL = [[52, 38, 52], [86, 92, 88], [128, 140, 128], [176, 152, 164], [226, 208, 214]];
  function degrade(img, w, h, rev, seed) {
    var r = rng(seed);
    var bs = Math.max(2, Math.round(w / 95)), sw = Math.round(w / bs), sh = Math.round(h / bs);
    var s = canvas(sw, sh), sx = s.getContext('2d');
    sx.save(); if (rev) { sx.translate(sw, sh); sx.rotate(Math.PI); } sx.drawImage(img, 0, 0, sw, sh); sx.restore();
    var d = sx.getImageData(0, 0, sw, sh), p = d.data, lum = new Float32Array(sw * sh), lo = 1, hi = 0, i;
    for (i = 0; i < lum.length; i++) { lum[i] = (0.3 * p[i * 4] + 0.59 * p[i * 4 + 1] + 0.11 * p[i * 4 + 2]) / 255; }
    var sorted = Array.from(lum).sort(); lo = sorted[Math.floor(sorted.length * 0.03)]; hi = sorted[Math.floor(sorted.length * 0.97)];
    for (i = 0; i < lum.length; i++) {
      var v = (lum[i] - lo) / Math.max(0.05, hi - lo) + (r() - 0.5) * 0.12;
      var k = Math.max(0, Math.min(4, Math.floor(v * 5)));
      p[i * 4] = ARCHIVE_PAL[k][0]; p[i * 4 + 1] = ARCHIVE_PAL[k][1]; p[i * 4 + 2] = ARCHIVE_PAL[k][2]; p[i * 4 + 3] = 255;
    }
    sx.putImageData(d, 0, 0);
    // a few displaced bands, like a damaged scan
    for (var b = 0; b < 3; b++) { var by = Math.floor(r() * sh), bh = 1 + Math.floor(r() * 3), off = Math.round((r() - 0.5) * 6); sx.drawImage(s, 0, by, sw, bh, off, by, sw, bh); }
    var c = canvas(w, h), cx = c.getContext('2d');
    cx.imageSmoothingEnabled = false; cx.drawImage(s, 0, 0, w, h);
    // wear: lost flecks near the edges and fine scratches
    cx.globalCompositeOperation = 'destination-out';
    for (i = 0; i < 260; i++) {
      var ex = r(), ey = r(), nearEdge = Math.min(ex, 1 - ex, ey, 1 - ey);
      if (nearEdge > 0.09 && r() > 0.12) continue;
      cx.globalAlpha = 0.5 + r() * 0.5; cx.fillRect(ex * w, ey * h, bs * (1 + r() * 2), bs * (0.6 + r()));
    }
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 0.28; cx.strokeStyle = '#efe4e6'; cx.lineWidth = 1;
    for (i = 0; i < 5; i++) { var x0 = r() * w; cx.beginPath(); cx.moveTo(x0, 0); cx.lineTo(x0 + (r() - 0.5) * 60, h); cx.stroke(); }
    cx.globalAlpha = 1;
    return c;
  }

  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function cardArt(ctx, t, img, card, x, y, w, h, seed) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    if (t.id === 'midnight') {
      ctx.save();
      ctx.shadowColor = 'rgba(179, 166, 201, .22)'; ctx.shadowBlur = 36; ctx.fillStyle = '#16141b';
      roundRect(ctx, x, y, w, h, 10); ctx.fill(); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
      ctx.clip();
      if (img) {
        ctx.save(); if (card.rev) { ctx.translate(x + w, y + h); ctx.rotate(Math.PI); ctx.drawImage(img, 0, 0, w, h); } else ctx.drawImage(img, x, y, w, h); ctx.restore();
        ctx.fillStyle = 'rgba(36, 26, 54, .14)'; ctx.fillRect(x, y, w, h);
      } else missingFace(ctx, t, card, x, y, w, h);
      ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(207, 204, 216, .38)'; ctx.lineWidth = 1.5; roundRect(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, 10); ctx.stroke(); ctx.restore();
      return;
    }
    // archive: a pasted-in plate, ever so slightly askew, in a double ink rule
    var tilt = (rng(seed + 'tilt')() - 0.5) * 0.018;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(tilt); ctx.translate(-w / 2, -h / 2);
    ctx.fillStyle = 'rgba(60, 38, 16, .18)'; ctx.fillRect(4, 6, w, h); // shadow on the page
    ctx.fillStyle = '#e6d4b6'; ctx.fillRect(0, 0, w, h);
    var drawn = false;
    if (img) { try { ctx.drawImage(degrade(img, w, h, card.rev, seed), 0, 0); drawn = true; } catch (e) { drawn = false; } }
    if (!drawn && img) { ctx.save(); if (card.rev) { ctx.translate(w, h); ctx.rotate(Math.PI); } ctx.drawImage(img, 0, 0, w, h); ctx.restore(); drawn = true; }
    if (!drawn) missingFace(ctx, t, card, 0, 0, w, h);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(214, 178, 120, .28)'; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(42, 27, 16, .85)'; ctx.lineWidth = 2; ctx.strokeRect(-1, -1, w + 2, h + 2);
    ctx.strokeStyle = 'rgba(42, 27, 16, .4)'; ctx.lineWidth = 1; ctx.strokeRect(-8, -8, w + 16, h + 16);
    ctx.restore();
  }

  // When a card's picture can't be loaded: a plain face that still names the card.
  function missingFace(ctx, t, card, x, y, w, h) {
    var dark = t.id === 'midnight';
    var g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, dark ? '#3a2b56' : '#e2cfa8'); g.addColorStop(1, dark ? '#09080c' : '#c9ab78');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.strokeStyle = dark ? 'rgba(179,166,201,.35)' : 'rgba(42,27,16,.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.36, w * 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.36, w * 0.06, 0, Math.PI * 2); ctx.stroke();
    var f = { fam: 'serif', size: Math.max(18, Math.round(w * 0.1)) }, lines = wrap(ctx, card.name, w * 0.8, f);
    ctx.fillStyle = dark ? '#eeebf4' : '#2a1b10'; ctx.font = css(f); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    lines.forEach(function (l, i) { ctx.fillText(l, x + w / 2, y + h * 0.6 + i * f.size * 1.2); });
    ctx.restore();
  }

  // ── layout: a page is a stack of blocks, each { h, draw(ctx, y) } ─────────

  function textBlock(ctx, text, font, color, opts) {
    opts = opts || {};
    var width = opts.width || COL_W, lh = Math.round(font.size * (opts.lh || 1.42));
    var lines = wrap(ctx, text, width, font);
    return { h: lines.length * lh, draw: function (c, y) {
      c.font = css(font); c.fillStyle = color; c.textAlign = opts.align || 'center'; c.textBaseline = 'top';
      var x = opts.x != null ? opts.x : (opts.align === 'left' ? COL_X : W / 2);
      lines.forEach(function (l, i) { c.fillText(l, x, y + i * lh); });
    } };
  }

  function labelBlock(ctx, t, text, color, opts) {
    opts = opts || {};
    var size = opts.size || 20, sp = t.label === 'mono' ? 5 : 3, width = opts.width || COL_W;
    var lines = labelLines(ctx, t, text, size, sp, width), font = labelFont(t, size), lh = Math.round(font.size * 1.5);
    return { h: lines.length * lh, draw: function (c, y) {
      c.font = css(font); c.fillStyle = color; c.textBaseline = 'top';
      lines.forEach(function (l, i) { spaced(c, l, opts.align === 'left' ? opts.x : (opts.x || W / 2), y + i * lh, sp, opts.align); });
    } };
  }

  function gap(h) { return { h: h, draw: function () {} }; }
  function stack(blocks) { return { h: blocks.reduce(function (a, b) { return a + b.h; }, 0), draw: function (c, y) { blocks.forEach(function (b) { b.draw(c, y); y += b.h; }); } }; }

  // The head of every page: moth, "the tarot room", a line of context, the moon, the title.
  function header(ctx, t, title, sub) {
    var size = 80, lines, f;
    for (; size >= 56; size -= 6) { f = { fam: 'black', size: size }; lines = wrap(ctx, title, COL_W, f); if (lines.length <= 2) break; }
    var lh = Math.round(f.size * 1.08), titleTop = 276;
    var h = titleTop + lines.length * lh + 70;
    return { h: h, draw: function (c, seed) {
      moth(c, W / 2, 84, 90, t.accent, t.id === 'midnight' ? '#09080c' : '#dcc290');
      c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillStyle = t.dim; c.font = css(labelFont(t, 21)); spaced(c, labelText(t, 'The Tarot Room'), W / 2, 166, t.label === 'mono' ? 7 : 5);
      c.fillStyle = t.accent; c.font = t.label === 'mono' ? css({ fam: 'mono', size: 23 }) : css({ fam: 'serif', size: 29, style: 'italic' });
      c.fillText(sub, W / 2, 202);
      crescent(c, W / 2, 250, 12, t.accent);
      lines.forEach(function (l, i) { distressed(c, l, W / 2, titleTop + i * lh, f, t.title, t.distress, seed + l); });
      ornament(c, titleTop + lines.length * lh + 34, t.accent);
    } };
  }

  // The foot of every page: a rule, the Nola Drift signature, the Tarot Room's address.
  var FOOT_H = 158;
  function footer(c, t, H, sigImg) {
    var y = H - 68 - FOOT_H;
    c.save(); c.strokeStyle = t.rule; c.lineWidth = 1; c.beginPath(); c.moveTo(150, y); c.lineTo(W - 150, y); c.stroke(); c.restore();
    var sh = signature(c, sigImg, W / 2, y + 20, 150, t.strong);
    c.fillStyle = t.accent; c.textAlign = 'center'; c.textBaseline = 'top'; c.font = css(labelFont(t, 19));
    spaced(c, labelText(t, 'The Tarot Room · noladrift.com'), W / 2, y + 20 + sh + 12, t.label === 'mono' ? 4 : 3);
  }

  // A row (or rows) of cards with position, name, orientation and word beneath each.
  function cardGrid(ctx, t, snap, imgs, cardW) {
    var n = snap.cards.length, cols = n <= 4 ? n : Math.min(5, Math.ceil(n / Math.ceil(n / 5)));
    var gapX = n <= 3 ? 44 : 28;
    var w = Math.min(cardW, (COL_W - gapX * (cols - 1)) / cols), h = Math.round(w * CARD_RATIO);
    var rows = [];
    for (var i = 0; i < n; i += cols) rows.push(snap.cards.slice(i, i + cols).map(function (card, j) { return { card: card, k: i + j }; }));
    // each card gets a lane as wide as the column allows, so names never run into each other
    var nameF = { fam: 'serif', size: n <= 3 ? 31 : 26 }, nameW = Math.floor(COL_W / cols) - 16;
    var cell = Math.max(w + gapX, nameW + 16);
    var rowBlocks = rows.map(function (row) {
      var under = row.map(function (it) {
        var parts = [labelBlock(ctx, t, (snap.cards.length > 1 ? roman(it.k + 1) + ' · ' : '') + it.card.posLabel, t.accent, { size: 18, width: nameW }), gap(4),
          textBlock(ctx, it.card.name, nameF, t.strong, { width: nameW, lh: 1.15 })];
        // orientation and the card's word share a line: "reversed · neglect"
        parts.push(gap(4), textBlock(ctx, (it.card.rev ? 'reversed · ' : '') + it.card.word, { fam: 'serif', size: 25, style: 'italic' }, it.card.rev ? t.accent : t.dim, { width: nameW, lh: 1.3 }));
        return stack(parts);
      });
      var uh = Math.max.apply(null, under.map(function (u) { return u.h; }));
      return { h: h + 24 + uh, draw: function (c, y) {
        var x0 = W / 2 - (row.length * cell) / 2 + (cell - w) / 2;
        row.forEach(function (it, j) {
          var x = x0 + j * cell;
          cardArt(c, t, imgs[it.k], it.card, x, y, w, h, snap.id + it.k);
          c.save(); c.translate(x + w / 2 - W / 2, 0); under[j].draw(c, y + h + 24); c.restore();
        });
      } };
    });
    var blocks = []; rowBlocks.forEach(function (b, i) { if (i) blocks.push(gap(40)); blocks.push(b); });
    return stack(blocks);
  }

  function boxed(ctx, t, label, text, font) {
    var inner = stack([labelBlock(ctx, t, label, t.accent, { size: 19 }), gap(16), textBlock(ctx, text, font, t.strong, { width: COL_W - 90, lh: 1.4 })]);
    return { h: inner.h + 52, draw: function (c, y) {
      c.save(); c.strokeStyle = t.box; c.lineWidth = 1.2; c.setLineDash(t.id === 'midnight' ? [6, 6] : []); c.strokeRect(COL_X + 10, y, COL_W - 20, inner.h + 52); c.restore();
      if (t.id === 'archive') { c.save(); c.strokeStyle = t.box; c.globalAlpha = 0.5; c.lineWidth = 1; c.strokeRect(COL_X + 17, y + 7, COL_W - 34, inner.h + 38); c.restore(); }
      inner.draw(c, y + 26);
    } };
  }

  function reflectionBlock(ctx, t, text) {
    return stack([labelBlock(ctx, t, 'A Note From the Wanderer', t.accent, { size: 19 }), gap(14),
      textBlock(ctx, '“' + text + '”', { fam: 'serif', size: 31, style: 'italic' }, t.body, { width: COL_W - 80, lh: 1.42 })]);
  }

  // ── pages ────────────────────────────────────────────────

  function makePage(base, contentH, headH) {
    var need = headH + contentH + 36 + FOOT_H + 68;
    return Math.max(base, need);
  }

  function paint(page, t, snap, assets) {
    var c = canvas(W, page.H), ctx = c.getContext('2d');
    if (!ctx) throw new Error('no canvas');
    ctx.textBaseline = 'top';
    if (t.id === 'midnight') { groundMidnight(ctx, page.H, snap.id + page.key); frameMidnight(ctx, page.H, t.accent); }
    else { groundArchive(ctx, page.H, snap.id + page.key); frameArchive(ctx, page.H, t.strong); }
    page.head.draw(ctx, snap.id + page.key);
    // content sits centred in the space between head and foot
    var room = page.H - page.head.h - FOOT_H - 68 - 36;
    page.body.draw(ctx, page.head.h + Math.max(0, Math.floor((room - page.body.h) / 2)));
    footer(ctx, t, page.H, assets.sig);
    return c;
  }

  // Overview: every card, the whole reading and the visitor's note.
  function overviewPage(ctx, t, snap, imgs, H, note) {
    var head = header(ctx, t, snap.spreadName, snap.dateText);
    var tail = [gap(34), boxed(ctx, t, 'The Whole Reading', snap.whole, { fam: 'serif', size: 30, style: 'italic' })];
    if (snap.reflection) tail.push(gap(44), reflectionBlock(ctx, t, snap.reflection));
    if (note) tail.push(gap(26), textBlock(ctx, note, t.label === 'mono' ? { fam: 'mono', size: 19 } : { fam: 'serif', size: 24, style: 'italic' }, t.dim, { lh: 1.3 }));
    var tailH = stack(tail).h;
    // size the cards to the room that is left, within readable limits
    var room = H - head.h - FOOT_H - 68 - 36 - tailH;
    var probe = cardGrid(ctx, t, snap, imgs, 100), under = probe.h - Math.round(100 * CARD_RATIO); // label height at a nominal width
    var rowsN = Math.ceil(snap.cards.length / (snap.cards.length <= 4 ? snap.cards.length : 5));
    var cardH = Math.floor((room - (under * rowsN) - 40 * (rowsN - 1)) / rowsN);
    var cardW = Math.max(140, Math.min(snap.cards.length <= 3 ? 250 : 190, Math.floor(cardH / CARD_RATIO)));
    var body = stack([cardGrid(ctx, t, snap, imgs, cardW)].concat(tail));
    return { key: 'overview', head: head, body: body, H: makePage(H, body.h, head.h) };
  }

  // One card in full: picture beside its name and glance, then its reading in place.
  function featurePage(ctx, t, snap, imgs, k, H, withWhole) {
    var card = snap.cards[k], n = snap.cards.length;
    var head = header(ctx, t, n > 1 ? cap(theOf(card.posLabel)) : snap.spreadName, n > 1 ? 'card ' + roman(k + 1) + ' of ' + roman(n) + ' · ' + snap.dateText : snap.dateText);
    var cw = 236, ch = Math.round(cw * CARD_RATIO), rx = COL_X + cw + 48, rw = COL_W - cw - 48;
    var side = stack([
      labelBlock(ctx, t, (n > 1 ? roman(k + 1) + ' · ' : '') + card.posLabel, t.accent, { size: 19, align: 'left', x: rx, width: rw }), gap(10),
      textBlock(ctx, card.name, { fam: 'serif', size: 46 }, t.strong, { align: 'left', x: rx, width: rw, lh: 1.1 }),
      card.rev ? textBlock(ctx, 'reversed', { fam: 'serif', size: 30, style: 'italic' }, t.accent, { align: 'left', x: rx, width: rw, lh: 1.35 }) : gap(0),
      gap(10),
      textBlock(ctx, card.word + ' · ' + card.keywords, t.label === 'mono' ? { fam: 'mono', size: 20 } : { fam: 'serif', size: 25, style: 'italic' }, t.dim, { align: 'left', x: rx, width: rw, lh: 1.4 }),
      gap(26),
      textBlock(ctx, card.glance, { fam: 'serif', size: 33, style: 'italic' }, t.strong, { align: 'left', x: rx, width: rw, lh: 1.36 })
    ]);
    var row = { h: Math.max(ch, side.h), draw: function (c, y) { cardArt(c, t, imgs[k], card, COL_X, y, cw, ch, snap.id + k); side.draw(c, y + Math.max(0, (ch - side.h) / 2)); } };
    var parts = [row, gap(30), labelBlock(ctx, t, 'In ' + theOf(card.posLabel), t.accent, { size: 19 }), gap(10),
      textBlock(ctx, card.text, { fam: 'serif', size: 31 }, t.body, { lh: 1.44 })];
    if (card.ask) parts.push(gap(24), textBlock(ctx, card.ask, { fam: 'serif', size: 29, style: 'italic' }, t.accent, { lh: 1.4 }));
    if (withWhole) {
      if (snap.whole) parts.push(gap(44), boxed(ctx, t, 'The Whole Reading', snap.whole, { fam: 'serif', size: 31, style: 'italic' }));
      if (snap.reflection) parts.push(gap(40), reflectionBlock(ctx, t, snap.reflection));
    }
    var body = stack(parts);
    return { key: 'card' + k, head: head, body: body, H: makePage(H, body.h, head.h) };
  }

  // Story: the whole reading, every card and its reading, on one tall image.
  // The cards take the room that is left (within readable limits) so it stays 9:16.
  function storyPage(ctx, t, snap, imgs, H) {
    var head = header(ctx, t, snap.spreadName, snap.dateText);
    var parts = [gap(44)];
    snap.cards.forEach(function (card, k) {
      if (k) parts.push(gap(34));
      parts.push(labelBlock(ctx, t, (snap.cards.length > 1 ? roman(k + 1) + ' · ' : '') + card.posLabel + ' — ' + card.name + (card.rev ? ', reversed' : ''), t.accent, { size: 19 }), gap(10),
        textBlock(ctx, card.glance, { fam: 'serif', size: 30, style: 'italic' }, t.strong, { lh: 1.32 }), gap(8),
        textBlock(ctx, card.text, { fam: 'serif', size: 28 }, t.body, { lh: 1.38 }));
    });
    if (snap.whole) parts.push(gap(42), boxed(ctx, t, 'The Whole Reading', snap.whole, { fam: 'serif', size: 30, style: 'italic' }));
    if (snap.reflection) parts.push(gap(34), reflectionBlock(ctx, t, snap.reflection));
    var tailH = stack(parts).h;
    var probe = cardGrid(ctx, t, snap, imgs, 100), under = probe.h - Math.round(100 * CARD_RATIO);
    var perRow = snap.cards.length <= 4 ? snap.cards.length : 5, rowsN = Math.ceil(snap.cards.length / perRow);
    var room = H - head.h - FOOT_H - 68 - 36 - tailH;
    var cardH = Math.floor((room - under * rowsN - 40 * (rowsN - 1)) / rowsN);
    var cardW = Math.max(130, Math.min(snap.cards.length <= 3 ? 230 : 170, Math.floor(cardH / CARD_RATIO)));
    var body = stack([cardGrid(ctx, t, snap, imgs, cardW)].concat(parts));
    return { key: 'story', head: head, body: body, H: makePage(H, body.h, head.h) };
  }

  // ── public ───────────────────────────────────────────────

  var fileSlug = function (s) { return String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); };

  function render(snap, opts) {
    opts = opts || {};
    var t = EDITIONS[opts.edition] || EDITIONS.midnight;
    var format = SIZES[opts.format] ? opts.format : 'portrait';
    if (!snap || !snap.cards || !snap.cards.length) return Promise.reject(new Error('no reading'));
    return fontsReady().then(function () {
      return Promise.all([loadImage(opts.signature)].concat(snap.cards.map(function (c) { return loadImage(c.img); })));
    }).then(function (loaded) {
      var assets = { sig: loaded[0] }, imgs = loaded.slice(1);
      var measure = canvas(10, 10).getContext('2d');
      var pages;
      if (format === 'story') pages = [storyPage(measure, t, snap, imgs, SIZES.story)];
      else if (snap.cards.length === 1) pages = [featurePage(measure, t, snap, imgs, 0, SIZES.portrait, true)];
      else {
        var total = snap.cards.length + 1;
        pages = [overviewPage(measure, t, snap, imgs, SIZES.portrait, 'the cards, one by one, on the next ' + (total - 1) + ' images →')]
          .concat(snap.cards.map(function (c, k) { return featurePage(measure, t, snap, imgs, k, SIZES.portrait, false); }));
      }
      var base = ['nola-drift-tarot', snap.date, t.id, format === 'story' ? 'story' : ''].filter(Boolean).map(fileSlug).join('-');
      return Promise.all(pages.map(function (p, i) {
        var c = paint(p, t, snap, assets);
        return new Promise(function (resolve, reject) {
          c.toBlob(function (b) {
            if (!b || !b.size) return reject(new Error('the image could not be made'));
            resolve({ blob: b, width: c.width, height: c.height, name: base + (pages.length > 1 ? '-' + (i + 1) + '-of-' + pages.length : '') + '.png' });
          }, 'image/png');
        });
      }));
    });
  }

  root.NDTarotCard = { render: render, editions: EDITIONS, formats: SIZES, fontsReady: fontsReady, _wrap: wrap };
})(window);
