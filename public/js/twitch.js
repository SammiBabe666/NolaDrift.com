/* Nola Drift · Live on Twitch: puts the video chosen in the admin into the player already on the page.
 * data-from answers { video: { kind: 'video' | 'clip', id, start } }. No answer, or nothing chosen: the
 * built-in video stays. Nothing about the visitor is sent or kept. */
(function () {
  'use strict';
  var from = document.currentScript && document.currentScript.getAttribute('data-from'), box = document.querySelector('.tw-live');
  var frame = box && box.querySelector('iframe'), link = box && box.querySelector('.tw-else a');
  if (!from || !frame || !window.fetch) return;
  fetch(from, { credentials: 'omit', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    var v = d && d.video, clip = v && v.kind === 'clip';
    if (!v || !(clip ? /^[A-Za-z0-9_-]{4,120}$/ : /^\d{5,15}$/).test(v.id)) return;
    var old = new URL(frame.src), next = new URL(clip ? 'https://clips.twitch.tv/embed' : 'https://player.twitch.tv/');
    next.searchParams.set(clip ? 'clip' : 'video', clip ? v.id : 'v' + v.id);
    old.searchParams.getAll('parent').forEach(function (p) { next.searchParams.append('parent', p); });
    next.searchParams.set('autoplay', 'false');
    var start = !clip && /^[0-9hms]{1,12}$/.test(v.start || '') ? v.start : '';
    if (start) next.searchParams.set('time', start);
    if (next.href === old.href) return;
    // a fresh frame rather than a new address in the old one, which would add a step to the Back button
    var player = frame.cloneNode(false);
    player.src = next.href;
    if (clip) player.title = 'A clip from Nola Drift, on Twitch';
    frame.parentNode.replaceChild(player, frame);
    if (link) link.href = clip ? 'https://clips.twitch.tv/' + v.id : 'https://www.twitch.tv/videos/' + v.id + (start ? '?t=' + start : '');
  }).catch(function () { /* the built-in video plays */ });
})();
