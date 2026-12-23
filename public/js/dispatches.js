// Dispatches from the Drift (the threshold and /timeline/).
//  · A long post on the threshold starts folded, with "Read more" / "Show less". The whole text
//    is always in the page: folding only hides part of it from view, and only with this script.
//  · Photographs open larger, with their captions; a post's photographs can be stepped through.
//  · The Facebook invitation beneath the newest dispatch tells analytics when it is seen and pressed.
//  · The Timeline shows ten posts at a time, with "load older dispatches" for the rest.
// Without this file every post is shown whole and every photograph opens as its large JPG.
(function () {
  'use strict';

  // ── Read more / Show less ──
  Array.prototype.forEach.call(document.querySelectorAll('.dsp-text.dsp-long'), function (box) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dsp-fold mono';
    btn.setAttribute('aria-controls', box.id);
    var set = function (open) {
      box.classList.toggle('is-folded', !open);
      btn.setAttribute('aria-expanded', String(open));
      btn.innerHTML = open ? 'show less <span aria-hidden="true">↑</span>' : 'read more <span aria-hidden="true">↓</span>';
    };
    set(false);
    // a short text that happens to have many short lines may already fit: no button then
    if (box.scrollHeight <= box.clientHeight + 4) { box.classList.remove('is-folded'); return; }
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      set(open);
      if (!open) { var r = box.getBoundingClientRect(); if (r.top < 0) box.scrollIntoView({ block: 'start' }); }
    });
    box.insertAdjacentElement('afterend', btn);
  });

  // ── The Timeline, a page at a time ──
  var tl = document.querySelector('.dsp-timeline');
  var more = document.querySelector('.dsp-more');
  if (tl && more) {
    var size = parseInt(tl.getAttribute('data-page'), 10) || 10;
    var entries = Array.prototype.slice.call(tl.children);
    // a link to one post further down (#dispatch-nd-d-…) shows everything up to it
    var target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    var shown = size;
    if (target) { var at = entries.indexOf(target.closest('.dsp-entry')); if (at >= shown) shown = Math.ceil((at + 1) / size) * size; }
    var draw = function () {
      entries.forEach(function (li, i) { li.hidden = i >= shown; });
      more.hidden = shown >= entries.length;
    };
    draw();
    more.addEventListener('click', function () {
      var first = entries[shown];
      shown += size;
      draw();
      if (first) { var h = first.querySelector('.dsp-when'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: false }); } }
    });
    if (target) target.scrollIntoView();
  }

  // ── The Facebook invitation (the threshold) ──
  // Two events: seen (once per page view, when half the card is on screen) and pressed. They go
  // through the page's own gtag() to the Google tag already inside the site's one Tag Manager
  // container, under the visitor's consent choice, so the container needs no trigger for them.
  // Nothing about the visitor is added.
  var invite = document.querySelector('.fb-invite');
  if (invite) {
    var tell = function (event) {
      if (typeof window.gtag !== 'function') return; // private previews have no analytics
      window.gtag('event', event, { page_location: location.origin + location.pathname, placement: invite.getAttribute('data-placement') });
    };
    var card = invite.querySelector('.fbi-card'), go = invite.querySelector('.fbi-btn');
    if (typeof IntersectionObserver === 'function') {
      var seen = new IntersectionObserver(function (list) {
        if (!list.some(function (e) { return e.isIntersecting; })) return;
        seen.disconnect();
        tell('facebook_dispatches_impression');
      }, { threshold: 0.5 });
      seen.observe(card);
    }
    go.addEventListener('click', function () { tell('facebook_dispatches_click'); });
    go.addEventListener('auxclick', function (e) { if (e.button === 1) tell('facebook_dispatches_click'); }); // middle click
  }

  // ── Photographs, larger ──
  if (typeof HTMLDialogElement !== 'function') return;
  var posts = Array.prototype.slice.call(document.querySelectorAll('.dsp-post')).filter(function (p) { return p.querySelector('.dsp-open'); });
  if (!posts.length) return;

  posts.forEach(function (post) {
    Array.prototype.forEach.call(post.querySelectorAll('.dsp-open img'), function (img) {
      var fail = function () { img.closest('.dsp-photo').classList.add('dsp-missing'); img.alt = ''; };
      img.addEventListener('error', fail);
      if (img.complete && img.naturalWidth === 0 && img.currentSrc) fail();
    });
  });

  var dlg = document.createElement('dialog');
  dlg.className = 'gal-lightbox dsp-lightbox';
  dlg.setAttribute('aria-label', 'Photograph from Dispatches from the Drift');
  dlg.innerHTML =
    '<div class="gal-lb-inner">' +
    '<button type="button" class="gal-lb-close" aria-label="Close">×</button>' +
    '<figure class="gal-lb-fig"><div class="gal-lb-frame"><picture><source type="image/webp"><img alt=""></picture></div>' +
    '<figcaption class="gal-caption gal-lb-caption"></figcaption></figure>' +
    '<button type="button" class="gal-lb-nav gal-lb-prev" aria-label="Previous photograph">‹</button>' +
    '<button type="button" class="gal-lb-nav gal-lb-next" aria-label="Next photograph">›</button>' +
    '<p class="gal-lb-count mono" aria-live="polite"></p></div>';
  document.body.appendChild(dlg);
  var img = dlg.querySelector('img'), source = dlg.querySelector('source'), frame = dlg.querySelector('.gal-lb-frame');
  var cap = dlg.querySelector('.gal-lb-caption'), count = dlg.querySelector('.gal-lb-count');
  var prev = dlg.querySelector('.gal-lb-prev'), next = dlg.querySelector('.gal-lb-next');
  var links = [], current = 0;

  function show(i) {
    current = (i + links.length) % links.length;
    var a = links[current], thumb = a.querySelector('img');
    var fc = a.closest('figure').querySelector('.dsp-caption');
    frame.classList.remove('gal-lb-failed');
    frame.style.aspectRatio = a.dataset.w + ' / ' + a.dataset.h;
    frame.style.setProperty('--lr', String(a.dataset.w / a.dataset.h));
    img.removeAttribute('srcset');
    source.srcset = a.dataset.webp;
    img.src = a.href;
    img.width = +a.dataset.w; img.height = +a.dataset.h;
    img.alt = thumb.getAttribute('alt') || '';
    frame.style.backgroundImage = thumb.currentSrc ? 'url("' + thumb.currentSrc + '")' : '';
    cap.textContent = fc ? fc.textContent : '';
    cap.hidden = !fc;
    count.textContent = links.length > 1 ? (current + 1) + ' of ' + links.length : '';
  }
  img.addEventListener('error', function () { frame.classList.add('gal-lb-failed'); });
  dlg.addEventListener('close', function () {
    document.documentElement.style.overflow = '';
    if (links[current]) links[current].focus();
  });
  posts.forEach(function (post) {
    var mine = Array.prototype.slice.call(post.querySelectorAll('.dsp-open'));
    mine.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; // a new tab still works
        e.preventDefault();
        links = mine;
        prev.hidden = next.hidden = links.length < 2;
        show(i);
        dlg.showModal();
        document.documentElement.style.overflow = 'hidden';
      });
    });
  });
  dlg.querySelector('.gal-lb-close').addEventListener('click', function () { dlg.close(); });
  prev.addEventListener('click', function () { show(current - 1); });
  next.addEventListener('click', function () { show(current + 1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('gal-lb-inner')) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (links.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
  });
  var x0 = null;
  dlg.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (x0 === null || links.length < 2) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
