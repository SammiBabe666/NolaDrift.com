// The Tarot Room — a three-card Past / Present / Future reading.
// Deck and interpretations: the Tarot Oracle by Nola Drift (public/data/tarot.json).
(function () {
  'use strict';
  var room = document.querySelector('.tarot-room');
  if (!room) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IMG = room.dataset.img;
  var POS = ['past', 'present', 'future'];
  var status = room.querySelector('.tarot-status');
  var spread = room.querySelector('.spread');
  var detail = room.querySelector('.reading-detail');
  var pickBox = room.querySelector('.tarot-pick');
  var fan = room.querySelector('.pick-fan');
  var pickedCount = room.querySelector('[data-picked]');
  var deck = null, reading = [], mode = 'deal';

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rand = function (n) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  function shuffled() {
    var a = deck.cards.map(function (c, i) { return i; });
    for (var i = a.length - 1; i > 0; i--) { var j = rand(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function draw(order) { return order.slice(0, 3).map(function (idx) { return { idx: idx, card: deck.cards[idx], rev: rand(2) === 1 }; }); }

  function load() {
    if (deck) return Promise.resolve(deck);
    status.textContent = 'Shuffling the deck…';
    return fetch(room.dataset.deck).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { deck = d; return d; })
      .catch(function () { status.textContent = 'The deck could not be reached. Please try again in a moment.'; throw new Error('deck'); });
  }

  function whole() {
    var tones = reading.map(function (r) { return (r.rev ? r.card.reversed : r.card.upright).tone || 'T'; }).join('');
    var t = deck.synthesis[tones];
    if (!t) return '';
    var v = t[(reading[0].idx + reading[1].idx + reading[2].idx) % t.length];
    var theme = function (r) { return (r.rev ? r.card.reversed : r.card.upright).theme; };
    var s = v.replace('{p}', theme(reading[0])).replace('{n}', theme(reading[1])).replace('{f}', theme(reading[2]));
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function render() {
    detail.innerHTML = '';
    spread.innerHTML = reading.map(function (r, k) {
      var c = r.card, o = r.rev ? c.reversed : c.upright;
      return '<li class="slot">' +
        '<span class="slot-pos">' + POS[k] + '</span>' +
        '<button type="button" class="card-btn' + (r.rev ? ' reversed' : '') + '" data-k="' + k + '" aria-label="' + POS[k] + ': ' + esc(c.name) + (r.rev ? ', reversed' : '') + '. Show the reading">' +
          '<span class="card-inner"><span class="card-face card-back"></span>' +
          '<span class="card-face card-front"><img src="' + IMG + c.slug + '.webp" alt="" width="300" height="513" decoding="async"></span></span>' +
        '</button>' +
        '<span class="slot-name">' + esc(c.name) + (r.rev ? ' <span class="mono">reversed</span>' : '') + '</span>' +
        '<span class="slot-word">' + esc(o.word) + '</span>' +
      '</li>';
    }).join('');
    var btns = spread.querySelectorAll('.card-btn');
    btns.forEach(function (b) { b.addEventListener('click', function () { show(+b.dataset.k); }); });
    var delay = reduce ? 0 : 450;
    btns.forEach(function (b, k) { setTimeout(function () { b.classList.add('flipped'); }, 150 + delay * k); });
    // If the control that started this reading has gone (it lived in the old reading),
    // give focus to the first card so keyboard users aren't dropped at the top of the page.
    var lost = !document.activeElement || document.activeElement === document.body || !document.contains(document.activeElement) || pickBox.contains(document.activeElement);
    if (lost && btns[0]) btns[0].focus({ preventScroll: true });
    setTimeout(function () {
      status.textContent = 'Your reading: ' + reading.map(function (r, k) { return POS[k] + ', ' + r.card.name + (r.rev ? ' reversed' : ''); }).join('; ') + '. Choose a card to read it.';
      show(-1);
    }, 150 + delay * 3);
    snapshot();
  }

  // A frozen copy of the finished reading, exactly as it was drawn and read, for the
  // reading cards (tarot-save.js). Later readings never change it.
  function snapshot() {
    var now = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var snap = {
      id: Date.now().toString(36) + rand(1e9).toString(36),
      spread: 'past-present-future',
      spreadName: 'Past, Present, Future',
      mode: mode,
      date: now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()),
      dateText: now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).toLowerCase(),
      whole: whole(),
      cards: reading.map(function (r, k) {
        var c = r.card, o = r.rev ? c.reversed : c.upright;
        return { pos: k, posLabel: POS[k], name: c.name, slug: c.slug, img: IMG + c.slug + '.webp', rev: !!r.rev,
          word: o.word, keywords: o.keywords, glance: o.glance, text: o[POS[k]], ask: o.ask };
      })
    };
    room.dispatchEvent(new CustomEvent('tarot:reading', { detail: JSON.parse(JSON.stringify(snap)) }));
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'tarot_reading_complete', tarot_spread: snap.spread, tarot_mode: mode });
  }

  function show(k) {
    spread.querySelectorAll('.card-btn').forEach(function (b) { if (+b.dataset.k === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    var html;
    if (k < 0) {
      html = '<div class="rd-card"><p class="mono">the whole reading</p><p class="rd-glance">' + esc(whole()) + '</p>' +
        '<p>Choose any card above to read it in its place.</p></div>';
    } else {
      var r = reading[k], c = r.card, o = r.rev ? c.reversed : c.upright;
      html = '<div class="rd-card">' +
        '<p class="mono">' + POS[k] + ' · ' + esc(o.word) + ' · ' + esc(o.keywords) + '</p>' +
        '<h3>' + esc(c.name) + (r.rev ? ', reversed' : '') + '</h3>' +
        '<p class="rd-glance">' + esc(o.glance) + '</p>' +
        '<p><strong>In the ' + POS[k] + ':</strong> ' + esc(o[POS[k]]) + '</p>' +
        '<p>' + esc(o.reflect) + '</p>' +
        '<p class="small">' + esc(c.explain) + ' ' + esc(c.symbol) + '</p>' +
        '<p class="small"><strong>' + (r.rev ? 'Shadow' : 'Light') + ':</strong> ' + esc(r.rev ? c.shadow : c.light) + '</p>' +
        '<p class="rd-ask">' + esc(o.ask) + '</p>' +
      '</div>';
    }
    detail.innerHTML = html +
      '<div class="rd-whole-wrap">' + (k >= 0 ? '<p class="rd-whole">' + esc(whole()) + '</p>' : '') + '</div>' +
      '<div class="rd-actions">' +
      '<button type="button" class="btn btn-relic" data-act="save-card" aria-haspopup="dialog">Save your reading</button>' +
      (k >= 0 ? '<button type="button" class="btn btn-ghost" data-act="whole">The whole reading</button>' : '') +
      '<button type="button" class="btn btn-ghost" data-act="deal">New reading</button><button type="button" class="btn btn-ghost" data-act="choose">Choose again</button></div>';
    if (k >= 0) detail.focus({ preventScroll: true });
  }

  function deal() {
    mode = 'deal';
    load().then(function () {
      pickBox.hidden = true;
      reading = draw(shuffled());
      render();
    });
  }

  function choose() {
    mode = 'choose';
    load().then(function () {
      var order = shuffled().slice(0, 12), picks = [];
      spread.innerHTML = ''; detail.innerHTML = '';
      pickBox.hidden = false; pickedCount.textContent = '0';
      status.textContent = 'Twelve cards lie face down. Let your hand choose three.';
      fan.innerHTML = order.map(function (idx, n) { return '<li><button type="button" aria-pressed="false" data-idx="' + idx + '" aria-label="Face-down card ' + (n + 1) + '"></button></li>'; }).join('');
      fan.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.getAttribute('aria-pressed') === 'true' || picks.length >= 3) return;
          b.setAttribute('aria-pressed', 'true'); b.disabled = true;
          picks.push(+b.dataset.idx);
          pickedCount.textContent = String(picks.length);
          if (picks.length === 3) {
            reading = picks.map(function (idx) { return { idx: idx, card: deck.cards[idx], rev: rand(2) === 1 }; });
            setTimeout(function () { pickBox.hidden = true; render(); }, reduce ? 0 : 400);
          }
        });
      });
      fan.querySelector('button').focus();
    });
  }

  room.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'deal') deal();
    else if (b.dataset.act === 'choose') choose();
    else if (b.dataset.act === 'whole') show(-1);
  });
})();
