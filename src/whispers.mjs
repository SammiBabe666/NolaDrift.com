// ─────────────────────────────────────────────────────────────
// WHISPERS FROM THE DRIFT — on the threshold
//
// Short lines that are already on the site, each linked back to the room
// it comes from. Nothing here is new writing: the whispers are gathered
// from the highlighted lines of the Drift page (src/data/drift.mjs, the
// paragraphs that start with "> ") and the six lines of The Low Way.
//
// Without JavaScript, the first three are shown. With it, one is shown at a
// time: a different one on every visit, chosen at random but never the one
// that visitor saw last time, and "another whisper" turns to the next. It
// never changes by itself, so nothing moves while someone is reading.
// ─────────────────────────────────────────────────────────────

import { drift, tenets } from './data/drift.mjs';
import { rooms } from './data/rooms.mjs';
import { esc, url, glyphLine, sigil } from './lib.mjs';

// Which room each section of the Drift page belongs to.
const from = { artist: 'artist', lowWay: 'lowWay', sound: 'sound', altar: 'altar', workshop: 'workshop', tarot: 'tarot', archive: 'archive' };

export function whisperList() {
  const out = [];
  for (const [section, room] of Object.entries(from)) {
    const lines = drift[section].text.filter((t) => t.startsWith('> ')).map((t) => t.slice(2));
    // Consecutive highlighted lines belong together (The Low Way closes with two).
    if (lines.length) out.push({ text: lines.join(' '), room });
  }
  for (const t of tenets) out.push({ text: t, room: 'lowWay' });
  return out;
}

export function whispers() {
  const list = whisperList();
  const item = (w, i) => {
    const r = rooms[w.room];
    return `<li class="whisper" data-n="${i}"${i > 2 ? ' data-later' : ''}>
      <blockquote class="whisper-q"><p>${esc(w.text)}</p></blockquote>
      <a class="whisper-from mono" href="${url(r.path)}">from ${esc(r.name.replace(/^The /, 'the ').toLowerCase())} <span aria-hidden="true">→</span></a>
    </li>`;
  };
  return `<section class="whispers" aria-labelledby="wh-h">
  <div class="whispers-frame">
    ${sigil('vessel', 'sigil whispers-sigil')}
    <h2 class="wn-h mono" id="wh-h">Whispers from the drift</h2>
    <ul class="whisper-list" aria-live="polite">${list.map(item).join('')}</ul>
    <button class="whisper-next mono" type="button" hidden>another whisper <span aria-hidden="true">✧</span></button>
    ${glyphLine('whispers', 5, 'glyph-line whispers-glyphs')}
  </div>
</section>`;
}

// Small and inline: picks a whisper at random on each visit (not the last one this browser saw), and turns on "another whisper".
export const whispersScript = `<script>(function(){var s=document.querySelector('.whispers');if(!s)return;var items=[].slice.call(s.querySelectorAll('.whisper')),btn=s.querySelector('.whisper-next'),list=s.querySelector('.whisper-list');if(items.length<2)return;var K='nd-whisper-last',last=-1;try{last=parseInt(localStorage.getItem(K),10);}catch(e){}var cur=Math.floor(Math.random()*(items.length-1));if(isNaN(last)||last<0||last>=items.length)cur=Math.floor(Math.random()*items.length);else if(cur>=last)cur++;function keep(){try{localStorage.setItem(K,String(cur));}catch(e){}}keep();list.setAttribute('aria-live','off');s.classList.add('is-single');function show(n){items.forEach(function(li,k){li.hidden=k!==n;li.classList.toggle('is-on',k===n);});}show(cur);list.setAttribute('aria-live','polite');btn.hidden=false;btn.addEventListener('click',function(){cur=(cur+1)%items.length;show(cur);keep();});})();</script>`;
