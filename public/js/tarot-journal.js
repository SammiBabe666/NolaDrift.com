// The Tarot Room: the card of the day and the reading journal.
//
// · Card of the day: one card for each date, chosen from the date itself (the visitor's own
//   calendar day), so everyone who visits on the same date meets the same card. Nothing random,
//   nothing stored.
// · Reading journal: "Keep this reading" saves the finished reading (the frozen snapshot that
//   tarot.js sends as `tarot:reading`) and an optional reflection to this browser's own storage.
//   Nothing is uploaded. Storage can be unavailable (private windows, blocked storage): then the
//   journal says so and the rest of the room works as before.
(function () {
  'use strict';
  var room = document.querySelector('.tarot-room');
  if (!room) return;
  var KEY = 'nd_tarot_journal', MAX = 40;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var push = function (o) { window.dataLayer = window.dataLayer || []; window.dataLayer.push(o); };

  // ── storage, carefully ──────────────────────────────────
  function readAll() { try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return null; } }
  function writeAll(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); return true; } catch (e) { return false; } }

  // ── the card of the day ─────────────────────────────────
  var today = new Date();
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var dayKey = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  var dayBox = document.querySelector('.card-of-day');
  function showDay(deck) {
    if (!dayBox || !deck || !deck.cards || !deck.cards.length) return;
    var h = hash('nola-drift:' + dayKey), card = deck.cards[h % deck.cards.length], rev = (hash(dayKey + ':turn') % 3) === 0;
    var o = rev ? card.reversed : card.upright, img = room.dataset.img + card.slug + '.webp';
    var when = today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    dayBox.querySelector('.cod-body').innerHTML =
      '<figure class="cod-card' + (rev ? ' is-reversed' : '') + '"><img src="' + esc(img) + '" alt="' + esc(card.name) + (rev ? ', reversed' : '') + '" width="300" height="513" loading="lazy" decoding="async"></figure>' +
      '<div class="cod-text">' +
        '<p class="mono">' + esc(when.toLowerCase()) + ' · ' + esc(o.word) + '</p>' +
        '<h3>' + esc(card.name) + (rev ? ', reversed' : '') + '</h3>' +
        '<p class="cod-glance">' + esc(o.glance) + '</p>' +
        (o.reflect ? '<p>' + esc(o.reflect) + '</p>' : '') +
        '<p class="cod-ask">' + esc(o.ask) + '</p>' +
      '</div>';
    dayBox.hidden = false;
  }

  // The deck is the same file tarot.js reads; the browser serves the second request from its cache.
  fetch(room.dataset.deck).then(function (r) { return r.ok ? r.json() : null; }).then(showDay).catch(function () {});

  // ── the journal ─────────────────────────────────────────
  var journal = document.querySelector('.tarot-journal');
  var keepBar = document.querySelector('.journal-keep');
  if (!journal || !keepBar) return;
  var listEl = journal.querySelector('.journal-list');
  var emptyEl = journal.querySelector('.journal-empty');
  var clearBtn = journal.querySelector('[data-journal="clear"]');
  var noteEl = keepBar.querySelector('textarea');
  var keepBtn = keepBar.querySelector('[data-journal="keep"]');
  var keepStatus = keepBar.querySelector('.journal-keep-status');
  var current = null;

  if (readAll() === null) {
    journal.querySelector('.journal-note').textContent = 'This browser is not letting the Tarot Room keep anything, so the journal is closed here. Your readings still work, and you can save them as images.';
    journal.hidden = false; clearBtn.hidden = true; return;
  }

  function render() {
    var list = readAll() || [];
    emptyEl.hidden = list.length > 0;
    clearBtn.hidden = list.length === 0;
    listEl.innerHTML = list.map(function (e) {
      return '<li class="journal-entry" data-id="' + esc(e.id) + '">' +
        '<p class="mono">' + esc(e.dateText || e.date) + (e.mode === 'choose' ? ' · chosen by hand' : '') + '</p>' +
        '<ol class="journal-cards">' + (e.cards || []).map(function (c) {
          return '<li><span class="mono">' + esc(c.posLabel) + '</span> ' + esc(c.name) + (c.rev ? ' <span class="mono">reversed</span>' : '') + ' <span class="journal-word">' + esc(c.word) + '</span></li>';
        }).join('') + '</ol>' +
        (e.whole ? '<p class="journal-whole">' + esc(e.whole) + '</p>' : '') +
        (e.note ? '<p class="journal-reflection"><span class="mono">your reflection</span> ' + esc(e.note) + '</p>' : '') +
        '<button type="button" class="journal-forget mono" data-journal="forget" aria-label="Forget the reading from ' + esc(e.dateText || e.date) + '">forget this reading</button>' +
      '</li>';
    }).join('');
    journal.hidden = false;
  }

  room.addEventListener('tarot:reading', function (ev) {
    current = ev.detail;
    keepBar.hidden = false; keepBtn.disabled = false; noteEl.value = ''; keepStatus.textContent = '';
    var ask = current.cards && current.cards[1] && current.cards[1].ask;
    noteEl.placeholder = ask ? ask : 'What does this reading stir in you?';
  });

  keepBtn.addEventListener('click', function () {
    if (!current) return;
    var list = readAll() || [];
    if (list.some(function (e) { return e.id === current.id; })) { keepStatus.textContent = 'Already in your journal.'; return; }
    var entry = { id: current.id, date: current.date, dateText: current.dateText, mode: current.mode, whole: current.whole, note: noteEl.value.trim().slice(0, 1200),
      cards: (current.cards || []).map(function (c) { return { posLabel: c.posLabel, name: c.name, rev: c.rev, word: c.word }; }) };
    list.unshift(entry);
    if (writeAll(list)) {
      keepStatus.textContent = 'Kept in your journal, in this browser only.'; keepBtn.disabled = true; render();
      push({ event: 'tarot_journal_keep', tarot_note: entry.note ? 'yes' : 'no' }); // never the reading or the note itself
    } else keepStatus.textContent = 'This browser would not keep it. Your reading is still here, and you can save it as an image.';
  });

  journal.addEventListener('click', function (e) {
    var b = e.target.closest('[data-journal]');
    if (!b) return;
    if (b.dataset.journal === 'forget') {
      var id = b.closest('.journal-entry').dataset.id;
      writeAll((readAll() || []).filter(function (x) { return x.id !== id; })); render();
      clearBtn.hidden ? journal.querySelector('.journal-h').focus() : clearBtn.focus();
    } else if (b.dataset.journal === 'clear') {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'press again to forget every reading'; setTimeout(function () { delete b.dataset.sure; b.textContent = 'clear the journal'; }, 5000); return; }
      try { localStorage.removeItem(KEY); } catch (x) {}
      delete b.dataset.sure; b.textContent = 'clear the journal'; render(); journal.querySelector('.journal-h').focus();
    }
  });

  render();
})();
