// The Gallery of the Drift: a larger view of each photograph, with its caption.
// Without this file every photo still opens: its link leads to the large JPG.
(function () {
  'use strict';
  var list = document.querySelector('.drift-gallery');
  if (!list || typeof HTMLDialogElement !== 'function') return;
  var links = Array.prototype.slice.call(list.querySelectorAll('.gal-open'));
  if (!links.length) return;

  // A photo that can't load shows a quiet frame instead of a broken image.
  links.forEach(function (a) {
    var img = a.querySelector('img');
    var fail = function () { a.closest('.gal-item').classList.add('gal-missing'); img.alt = ''; };
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) fail();
  });

  var dlg = document.createElement('dialog');
  dlg.className = 'gal-lightbox';
  dlg.setAttribute('aria-label', 'Photograph from the Gallery of the Drift');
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
  var current = 0, opener = null;
  if (links.length < 2) { prev.hidden = true; next.hidden = true; }

  function show(i) {
    current = (i + links.length) % links.length;
    var a = links[current], thumb = a.querySelector('img');
    frame.classList.remove('gal-lb-failed');
    frame.style.aspectRatio = a.dataset.w + ' / ' + a.dataset.h;
    frame.style.setProperty('--lr', String(a.dataset.w / a.dataset.h));
    // the small version shows at once; the large one replaces it when it arrives
    img.removeAttribute('srcset');
    source.srcset = a.dataset.webp;
    img.src = a.href;
    img.width = +a.dataset.w; img.height = +a.dataset.h;
    img.alt = thumb.getAttribute('alt') || '';
    frame.style.backgroundImage = thumb.currentSrc ? 'url("' + thumb.currentSrc + '")' : '';
    cap.innerHTML = a.closest('figure').querySelector('.gal-caption').innerHTML;
    count.textContent = links.length > 1 ? (current + 1) + ' of ' + links.length : '';
  }
  img.addEventListener('error', function () { frame.classList.add('gal-lb-failed'); });

  function open(i) {
    opener = links[i];
    show(i);
    dlg.showModal();
    document.documentElement.style.overflow = 'hidden';
  }
  dlg.addEventListener('close', function () {
    document.documentElement.style.overflow = '';
    if (opener) links[current].focus();
  });
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; // a new tab still works
      e.preventDefault();
      open(i);
    });
  });
  dlg.querySelector('.gal-lb-close').addEventListener('click', function () { dlg.close(); });
  prev.addEventListener('click', function () { show(current - 1); });
  next.addEventListener('click', function () { show(current + 1); });
  // pressing the dark space around the photo closes it
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('gal-lb-inner')) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (links.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
  });
  // a sideways swipe on a phone moves between photographs
  var x0 = null;
  dlg.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (x0 === null || links.length < 2) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
