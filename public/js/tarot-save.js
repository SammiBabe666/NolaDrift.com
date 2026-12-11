// ─────────────────────────────────────────────────────────────
// THE TAROT ROOM — "Save your reading" (preview, save, share).
//
// Listens for the finished-reading snapshot from tarot.js, draws it with
// tarot-card.js, shows the result before saving, and saves or shares it with
// what each browser actually supports:
//
//   iPhone / iPad  — the share sheet with the image(s) only, so it offers
//                    "Save Image"; without file sharing, the images are shown
//                    to press and hold ("Save to Photos"), with links to open each.
//   Android        — downloads (they land in Downloads and show in Photos / Gallery);
//                    "Share" opens the share sheet with the images.
//   Desktop        — downloads.
//
// Nothing leaves the visitor's device. Analytics get only the event, the edition,
// the shape and the page count: never cards, interpretations or the visitor's note.
// ─────────────────────────────────────────────────────────────
(function () {
  'use strict';
  var room = document.querySelector('.tarot-room');
  var dlg = room && room.querySelector('.relic');
  if (!dlg || !window.NDTarotCard) return;

  var $ = function (sel) { return dlg.querySelector(sel); };
  var stage = $('.relic-stage'), list = $('.relic-pages'), wait = $('.relic-wait'), statusBox = $('.relic-status'), hold = $('.relic-hold');
  var saveBtn = $('[data-relic="save"]'), shareBtn = $('[data-relic="share"]'), note = $('.relic-note textarea'), whichBox = $('.relic-which');
  var ua = navigator.userAgent || '';
  var device = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/i.test(ua) ? 'android' : 'desktop';
  var current = null, previous = null, made = null, pending = null, seq = 0, opener = null, noteTimer = null;

  saveBtn.textContent = device === 'desktop' ? 'Download your reading' : 'Save Reading to Phone';
  if (!navigator.share) shareBtn.hidden = true;

  room.addEventListener('tarot:reading', function (e) {
    if (current) previous = current;
    current = e.detail;
  });

  function track(name, extra) {
    var o = chosen();
    var ev = { event: 'tarot_card_' + name, tarot_edition: o.edition, tarot_format: o.format, tarot_pages: made ? made.pages.length : 0 };
    for (var k in extra) ev[k] = extra[k];
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(ev);
  }

  function radio(name) { var r = dlg.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; }
  function chosen() {
    return { edition: radio('relic-edition') || 'midnight', format: radio('relic-format') || 'portrait', which: radio('relic-which') || 'current', note: (note.value || '').replace(/\s+/g, ' ').trim().slice(0, 240) };
  }
  function snapFor(o) {
    var base = o.which === 'previous' && previous ? previous : current;
    if (!base) return null;
    var s = JSON.parse(JSON.stringify(base)); // the stored snapshot itself is never changed
    s.reflection = o.note;
    return s;
  }

  function setStatus(msg, kind) {
    statusBox.textContent = msg || '';
    statusBox.classList.toggle('is-error', kind === 'error');
  }
  function busy(on) { saveBtn.disabled = on; shareBtn.disabled = on; saveBtn.toggleAttribute('aria-busy', on); }

  function clearMade() {
    if (made) made.pages.forEach(function (p) { URL.revokeObjectURL(p.url); });
    made = null;
    list.innerHTML = '';
    hold.hidden = true; hold.innerHTML = '';
  }

  function pageCountText(n, fmt) { return fmt === 'story' || n === 1 ? 'one image' : 'a set of ' + (n + 1) + ' images'; }

  // Draw the card(s) for the chosen options. Save and share stay off until it has worked.
  function draw() {
    var o = chosen(), snap = snapFor(o), my = ++seq;
    if (!snap) return;
    dlg.querySelectorAll('[data-pages]').forEach(function (el) { el.textContent = pageCountText(snap.cards.length, el.dataset.pages); });
    busy(true); clearMade();
    stage.setAttribute('aria-busy', 'true'); stage.classList.remove('is-revealed');
    wait.hidden = false; wait.textContent = 'Drawing your card…';
    setStatus('');
    var slow = setTimeout(function () { if (my === seq) wait.textContent = 'Still drawing (waiting for the lettering to arrive)…'; }, 2500);
    pending = NDTarotCard.render(snap, { edition: o.edition, format: o.format, signature: room.dataset.signature })
      .then(function (pages) {
        if (my !== seq) return null;
        pages.forEach(function (p) { p.url = URL.createObjectURL(p.blob); });
        made = { pages: pages, snap: snap, opts: o };
        var names = snap.cards.map(function (c) { return c.name + (c.rev ? ' reversed' : ''); }).join(', ');
        list.innerHTML = '';
        pages.forEach(function (p, i) {
          var li = document.createElement('li'), img = new Image();
          img.src = p.url; img.width = p.width; img.height = p.height; img.decoding = 'async';
          img.alt = 'Your reading card' + (pages.length > 1 ? ', image ' + (i + 1) + ' of ' + pages.length : '') + ': ' + snap.spreadName + ' · ' + names;
          li.append(img);
          if (pages.length > 1) { var cap = document.createElement('span'); cap.className = 'mono'; cap.textContent = (i + 1) + ' / ' + pages.length; li.append(cap); }
          list.append(li);
        });
        wait.hidden = true;
        stage.setAttribute('aria-busy', 'false');
        requestAnimationFrame(function () { stage.classList.add('is-revealed'); });
        busy(false);
        setStatus(pages.length > 1 ? 'Your reading is ready: ' + pages.length + ' images. Scroll the preview to see them all.' : 'Your reading is ready.');
        return made;
      })
      .catch(function (err) {
        if (my !== seq) return null;
        console.warn('tarot card:', err);
        wait.hidden = false;
        wait.textContent = 'The card could not be drawn in this browser.';
        stage.setAttribute('aria-busy', 'false');
        setStatus('Sorry: this browser could not make the image, so nothing was saved. Try another edition, or another browser. Your reading is still here.', 'error');
        saveBtn.disabled = true; shareBtn.disabled = true;
        return null;
      })
      .finally(function () { clearTimeout(slow); });
    return pending;
  }

  function open(btn) {
    if (!current) return;
    opener = btn;
    var cur = dlg.querySelector('input[name="relic-which"][value="current"]');
    if (cur) cur.checked = true;
    whichBox.hidden = !previous;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    draw().then(function (m) { if (m) track('preview'); });
  }
  function close() { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
  dlg.addEventListener('close', function () {
    if (dlg.open) return; // the close event arrives late: ignore it if the panel has already been reopened
    clearTimeout(noteTimer); seq++; clearMade(); setStatus(''); if (opener && document.contains(opener)) opener.focus({ preventScroll: true }); });

  room.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act="save-card"]');
    if (b) open(b);
  });
  dlg.addEventListener('change', function (e) { if (e.target.matches('input[type="radio"]')) draw(); });
  note.addEventListener('input', function () { clearTimeout(noteTimer); noteTimer = setTimeout(draw, 650); });
  dlg.addEventListener('click', function (e) {
    var b = e.target.closest('[data-relic]');
    if (e.target === dlg) { // a tap on the backdrop, outside the panel
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
      return;
    }
    if (!b) return;
    var act = b.dataset.relic;
    if (act === 'back' || act === 'new') close(); // "new" also carries data-act="deal" for tarot.js
    else if (act === 'save') act_(saveImages);
    else if (act === 'share') act_(shareImages);
  });

  // Use the finished images straight away when they exist, so the share sheet opens
  // within the same tap (iPhone Safari only allows it during the tap).
  function act_(fn) {
    if (saveBtn.disabled && !made) return;
    var fresh = !made;
    var go = function (m) { if (!m) return; busy(true); Promise.resolve(fn(m, fresh)).finally(function () { busy(false); }); };
    if (made) go(made); else if (pending) { setStatus('Finishing your card…'); pending.then(go); }
  }

  function files(m) {
    try { return typeof File === 'function' ? m.pages.map(function (p) { return new File([p.blob], p.name, { type: 'image/png', lastModified: Date.now() }); }) : []; } catch (e) { return []; }
  }
  function canShare(fs) { try { return !!(fs.length && navigator.share && navigator.canShare && navigator.canShare({ files: fs })); } catch (e) { return false; } }

  function download(p) {
    var a = document.createElement('a');
    a.href = p.url; a.download = p.name; a.rel = 'noopener'; a.hidden = true;
    document.body.append(a); a.click(); a.remove();
  }
  function downloadAll(m) {
    return new Promise(function (resolve) {
      m.pages.forEach(function (p, i) { setTimeout(function () { download(p); if (i === m.pages.length - 1) resolve(); }, i * 450); });
    });
  }

  // iPhone without file sharing: the images themselves, to press and hold.
  function holdToSave(m) {
    hold.innerHTML = '';
    var p = document.createElement('p');
    p.textContent = m.pages.length > 1
      ? 'Press and hold each image in the preview, then tap “Save to Photos”. Or open them one at a time:'
      : 'Press and hold the image in the preview, then tap “Save to Photos”. Or open it on its own:';
    hold.append(p);
    var ul = document.createElement('ul');
    m.pages.forEach(function (pg, i) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = pg.url; a.target = '_blank'; a.rel = 'noopener'; a.download = pg.name;
      a.textContent = m.pages.length > 1 ? 'Open image ' + (i + 1) + ' of ' + m.pages.length : 'Open the image';
      li.append(a); ul.append(li);
    });
    hold.append(ul);
    hold.hidden = false;
    hold.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    setStatus('Your browser can’t save straight to Photos from here, so the images are ready to press and hold.');
    track('save', { tarot_save_method: 'hold-to-save' });
  }

  function saveImages(m, fresh) {
    var n = m.pages.length, fs = files(m);
    if (device === 'ios') {
      if (canShare(fs)) {
        return navigator.share({ files: fs }).then(function () { // images only, so the sheet offers "Save Image"
          setStatus(n > 1 ? 'Done. If you chose “Save ' + n + ' Images”, your reading is in Photos.' : 'Done. If you chose “Save Image”, your reading is in Photos.');
          track('save', { tarot_save_method: 'share-sheet' });
        }).catch(function (e) {
          if (e && e.name === 'AbortError') return setStatus('Not saved. Your card is still here whenever you’re ready.');
          if (e && e.name === 'NotAllowedError' && fresh) { saveBtn.focus(); return setStatus('Your card is ready. Tap “Save Reading to Phone” again to open the save sheet.'); }
          holdToSave(m);
        });
      }
      return holdToSave(m);
    }
    return downloadAll(m).then(function () {
      if (device === 'android') setStatus(n > 1
        ? 'Downloading ' + n + ' images to your Downloads; they appear in Photos / Gallery. If Chrome asks, allow it to download multiple files.'
        : 'Downloading ' + m.pages[0].name + ' to your Downloads; it appears in Photos / Gallery.');
      else setStatus(n > 1 ? 'Downloading ' + n + ' images. If your browser asks, allow multiple downloads.' : 'Downloading ' + m.pages[0].name + '.');
      track('save', { tarot_save_method: 'download' });
    });
  }

  function shareImages(m, fresh) {
    var fs = files(m), url = room.dataset.share || location.href.split('#')[0];
    var title = 'A reading from the Tarot Room', text = 'A reading from Nola Drift’s Tarot Room';
    var p;
    if (canShare(fs)) p = navigator.share({ title: title, text: text, files: fs }).then(function () { setStatus('Shared.'); track('share', { tarot_share_method: 'images' }); });
    else if (navigator.share) p = navigator.share({ title: title, text: text, url: url }).then(function () { setStatus('This browser can share links but not images, so the Tarot Room’s link was shared. “Save” keeps the picture.'); track('share', { tarot_share_method: 'link' }); });
    else p = Promise.reject(new Error('no share'));
    return p.catch(function (e) {
      if (e && e.name === 'AbortError') return setStatus('');
      if (e && e.name === 'NotAllowedError' && fresh) { shareBtn.focus(); return setStatus('Your card is ready. Tap “Share” again to open the share sheet.'); }
      return (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject())
        .then(function () { setStatus('Sharing isn’t available in this browser, so the Tarot Room’s link was copied. Save the image to share the picture itself.'); })
        .catch(function () { setStatus('Sharing isn’t available in this browser. Save the image, then share it from your photos.', 'error'); });
    });
  }
})();
