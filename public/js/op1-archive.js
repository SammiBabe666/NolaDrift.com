/* The OP-1 Archive on /workshop/: search, filters, previews, and links straight to one sound
 * (/workshop/#op1-<name>). Without this script every listing shows and every download works. */
(function () {
  var root = document.getElementById('op-1-archive');
  if (!root) return;
  var FIRST = 12;
  var form = root.querySelector('.op1a-find'), items = [].slice.call(root.querySelectorAll('.op1a-item'));
  var count = root.querySelector('.op1a-count'), none = root.querySelector('.op1a-none'), all = root.querySelector('.op1a-all');
  var open = false;

  function draw() {
    var words = form.q.value.toLowerCase().split(/\s+/).filter(Boolean), cat = form.cat.value, col = form.col.value, host = form.host.value;
    var filtering = !!(words.length || cat || col || host), n = 0;
    items.forEach(function (li) {
      var d = li.dataset;
      var ok = (!cat || d.cat === cat) && (!col || d.col === col) && (!host || d.host === host) && words.every(function (w) { return d.q.indexOf(w) >= 0; });
      if (ok) n++;
      li.hidden = !ok || (!filtering && !open && n > FIRST);
    });
    none.hidden = n > 0;
    all.hidden = filtering || open || n <= FIRST;
    count.textContent = filtering ? n + (n === 1 ? ' sound' : ' sounds') + ' found' : items.length + ' sounds in the archive';
  }
  form.addEventListener('input', draw);
  form.addEventListener('submit', function (e) { e.preventDefault(); draw(); });
  root.querySelector('.op1a-clear').addEventListener('click', function () { form.reset(); draw(); form.q.focus(); });
  all.querySelector('button').addEventListener('click', function () {
    open = true; draw();
    var next = items[FIRST] && items[FIRST].querySelector('summary');
    if (next) next.focus({ preventScroll: true });
  });

  // one sound, straight from a link
  function toHash() {
    var id = location.hash.slice(1), d = /^op1-/.test(id) && document.getElementById(id);
    if (!d || !root.contains(d)) return;
    form.reset(); open = true; draw();
    d.open = true;
    d.closest('.op1a-item').scrollIntoView({ block: 'center' });
  }
  window.addEventListener('hashchange', toHash);

  // previews: one at a time, nothing loads until it is asked for
  var audio = null, now = null;
  function off() { if (now) { now.classList.remove('is-on'); now.setAttribute('aria-label', 'Play a preview of ' + now.dataset.title); } now = null; }
  root.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.op1a-play');
    if (!b) return;
    if (!audio) { audio = new Audio(); audio.addEventListener('ended', off); audio.addEventListener('error', off); }
    if (now === b) { audio.pause(); off(); return; }
    off();
    document.querySelectorAll('audio, video').forEach(function (m) { m.pause(); });
    now = b; b.classList.add('is-on'); b.setAttribute('aria-label', 'Stop the preview of ' + b.dataset.title);
    audio.src = b.dataset.preview;
    audio.play().catch(function () { if (now === b) off(); });
  });

  draw(); toHash();
})();
