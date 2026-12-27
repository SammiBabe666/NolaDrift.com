// The Altar: a larger view of each instrument's photographs, stepped through one instrument at a time.
// Without this file every photograph still opens: its link leads to the large JPG.
(function () {
  'use strict';
  // The admin's preview opens at the piece being edited.
  var at0 = document.getElementById(document.documentElement.dataset.goto || '');
  if (at0) {
    document.documentElement.style.scrollBehavior = 'auto';
    var there = function () { at0.scrollIntoView(); };
    there(); window.addEventListener('load', there);
  }
  var links = Array.prototype.slice.call(document.querySelectorAll('.inst-open'));
  if (!links.length || typeof HTMLDialogElement !== 'function') return;
  var dlg = document.createElement('dialog');
  dlg.className = 'gal-lightbox';
  dlg.setAttribute('aria-label', 'Photograph from the Altar');
  dlg.innerHTML =
    '<div class="gal-lb-inner"><button type="button" class="gal-lb-close" aria-label="Close">×</button>' +
    '<figure class="gal-lb-fig"><div class="gal-lb-frame"><picture><source type="image/webp"><img alt=""></picture></div>' +
    '<figcaption class="gal-caption gal-lb-caption"></figcaption></figure>' +
    '<button type="button" class="gal-lb-nav gal-lb-prev" aria-label="Previous photograph">‹</button>' +
    '<button type="button" class="gal-lb-nav gal-lb-next" aria-label="Next photograph">›</button>' +
    '<p class="gal-lb-count mono" aria-live="polite"></p></div>';
  document.body.appendChild(dlg);
  var $ = function (s) { return dlg.querySelector(s); };
  var img = $('img'), source = $('source'), frame = $('.gal-lb-frame'), cap = $('.gal-lb-caption'), count = $('.gal-lb-count');
  var set = [], at = 0;
  function show(i) {
    at = (i + set.length) % set.length;
    var a = set[at], thumb = a.querySelector('img');
    frame.classList.remove('gal-lb-failed');
    frame.style.aspectRatio = a.dataset.w + ' / ' + a.dataset.h;
    frame.style.setProperty('--lr', String(a.dataset.w / a.dataset.h));
    frame.style.backgroundImage = thumb.currentSrc ? 'url("' + thumb.currentSrc + '")' : '';
    source.srcset = a.dataset.webp; img.src = a.href;
    img.width = +a.dataset.w; img.height = +a.dataset.h; img.alt = thumb.alt;
    cap.textContent = a.dataset.caption || ''; cap.hidden = !a.dataset.caption;
    count.textContent = set.length > 1 ? (at + 1) + ' of ' + set.length : '';
    $('.gal-lb-prev').hidden = $('.gal-lb-next').hidden = set.length < 2;
  }
  img.addEventListener('error', function () { frame.classList.add('gal-lb-failed'); });
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; // a new tab still works
      e.preventDefault();
      set = Array.prototype.slice.call(a.closest('.instrument').querySelectorAll('.inst-open'));
      show(set.indexOf(a));
      dlg.showModal();
      document.documentElement.style.overflow = 'hidden';
    });
  });
  dlg.addEventListener('close', function () { document.documentElement.style.overflow = ''; if (set[at]) set[at].focus(); });
  $('.gal-lb-close').addEventListener('click', function () { dlg.close(); });
  $('.gal-lb-prev').addEventListener('click', function () { show(at - 1); });
  $('.gal-lb-next').addEventListener('click', function () { show(at + 1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('gal-lb-inner')) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (set.length < 2 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault(); show(at + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  var x0 = null;
  dlg.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (x0 === null || set.length < 2) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
