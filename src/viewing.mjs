// The Viewing Room: the list of the website's videos (videos.json, read by the counter so that only real
// videos are counted) and the small additions pages with a video need. The counter itself lives in the
// admin's repository (viewing-room/); the script on the page is public/js/viewing.js.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const COUNTER = 'https://nd-viewing-room.d-morehousedep.workers.dev/note';
const YT = /https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/, VIMEO = /https:\/\/player\.vimeo\.com\/video\/(\d+)/;
export const hasVideo = (html) => /<video[\s>]/.test(html) || [...html.matchAll(/<iframe[^>]*\ssrc="([^"]+)"/g)].some((m) => YT.test(m[1]) || VIMEO.test(m[1]));

// YouTube only tells a page what its player is doing when the address asks for it.
export const listenable = (html, origin) => html.replace(/(<iframe[^>]*\ssrc=")(https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/[\w-]{11})(\?[^"]*)?"/g,
  (all, a, src, q = '') => (q.includes('enablejsapi') ? all : `${a}${src}${q ? q + '&amp;' : '?'}enablejsapi=1&amp;origin=${encodeURIComponent(origin)}"`));

const plain = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const attr = (tag, name) => plain((tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1]);

// Every video on every page people can find. A page that is hidden from search stays out: this list is public.
export function videoList(out, { base, siteUrl }) {
  const found = new Map();
  const files = readdirSync(out, { recursive: true }).map(String).filter((f) => f.endsWith('.html') && !f.startsWith('_admin'));
  // a video's own page before the front page or an archive: longer addresses say more
  for (const f of files.sort((a, b) => b.split('/').length - a.split('/').length || a.localeCompare(b))) {
    const html = readFileSync(join(out, f), 'utf8');
    if (/<meta name="robots" content="[^"]*noindex/.test(html) && siteUrl === 'https://noladrift.com') continue;
    if (/http-equiv="refresh"/.test(html)) continue;
    const page = siteUrl + base + f.replace(/index\.html$/, '');
    const add = (id, v) => { if (!found.has(id)) found.set(id, { id, ...v, page }); };
    for (const m of html.matchAll(/<video[^>]*>[\s\S]*?<\/video>/g)) {
      const src = (m[0].match(/<source[^>]*\ssrc="([^"]+)"/) || m[0].match(/<video[^>]*\ssrc="([^"]+)"/) || [])[1];
      if (!src || /^https?:/.test(src)) continue;
      const tag = m[0].slice(0, m[0].indexOf('>') + 1), poster = attr(tag, 'poster');
      add('/' + src.replace(/[#?].*$/, '').slice(base.length), { title: attr(tag, 'aria-label') || src.split('/').pop(), thumb: poster ? siteUrl + poster : null, kind: 'site' });
    }
    for (const m of html.matchAll(/<iframe[^>]*>/g)) {
      const src = attr(m[0], 'src'), y = src.match(YT), v = src.match(VIMEO);
      if (y) add('youtube:' + y[1], { title: attr(m[0], 'title') || 'A YouTube video', thumb: `https://i.ytimg.com/vi/${y[1]}/mqdefault.jpg`, kind: 'youtube' });
      if (v) add('vimeo:' + v[1], { title: attr(m[0], 'title') || 'A Vimeo video', thumb: null, kind: 'vimeo' });
    }
  }
  const videos = [...found.values()].sort((a, b) => a.id.localeCompare(b.id));
  writeFileSync(join(out, 'videos.json'), JSON.stringify({ schema: 1, videos }, null, 1));
  return videos;
}
