// ─────────────────────────────────────────────────────────────
// WHISPERS FROM THE DRIFT — the templates (section, one whisper, rotation script).
//
// Like journal-render.mjs this needs only data, never files: the build also publishes it at
// /_admin/whispers-render.mjs, so the Whispers Manager in the music admin previews a whisper
// with exactly these templates before it goes live. Keep it free of node: imports.
//
// A whisper, as these templates take it:
//   text    the words
//   href    where "from …" leads (a page on the site or a full https:// address), or empty
//   from    what the line under it says, e.g. "the low way" or "the journal, “Title”"
//   edited  true when the words were lightly edited from the original passage
// ─────────────────────────────────────────────────────────────
import { esc, url, glyphLine, sigil } from './render-core.mjs';

// The line under a whisper. An edited passage says so ("an edited excerpt from …").
export function whisperFrom(w) {
  const words = `${w.edited ? 'edited excerpt from' : 'from'} ${w.from || 'nola drift'}`;
  return w.href
    ? `<a class="whisper-from mono" href="${esc(url(w.href))}">${esc(words)} <span aria-hidden="true">→</span></a>`
    : `<span class="whisper-from mono">${esc(words)}</span>`;
}

export const whisperItem = (w, i) => `<li class="whisper" data-n="${i}"${i > 2 ? ' data-later' : ''}>
      <blockquote class="whisper-q"><p>${esc(w.text)}</p></blockquote>
      ${whisperFrom(w)}
    </li>`;

export const whispersSection = (list) => `<section class="whispers" aria-labelledby="wh-h">
  <div class="whispers-frame">
    ${sigil('vessel', 'sigil whispers-sigil')}
    <h2 class="wn-h mono" id="wh-h">Whispers from the drift</h2>
    <ul class="whisper-list" aria-live="polite">${list.map(whisperItem).join('')}</ul>
    <button class="whisper-next mono" type="button" hidden>another whisper <span aria-hidden="true">✧</span></button>
    ${glyphLine('whispers', 5, 'glyph-line whispers-glyphs')}
  </div>
</section>`;

// Small and inline. On each visit one whisper is chosen at random from those this browser has not
// seen lately, and "another whisper" does the same; it never changes by itself. "Lately" is the
// last few shown (up to 60% of them, at most 50), remembered in this browser only.
export const whispersScript = `<script>(function(){var s=document.querySelector('.whispers');if(!s)return;var items=[].slice.call(s.querySelectorAll('.whisper')),btn=s.querySelector('.whisper-next'),list=s.querySelector('.whisper-list');if(items.length<2)return;var n=items.length,K='nd-whisper-recent',R=Math.min(50,Math.max(1,Math.floor(n*0.6))),seen=[];function key(li){return li.querySelector('p').textContent.slice(0,80);}try{seen=JSON.parse(localStorage.getItem(K)||'[]');if(!Array.isArray(seen))seen=[];}catch(e){seen=[];}function pick(){var fresh=[];for(var k=0;k<n;k++)if(seen.indexOf(key(items[k]))<0)fresh.push(k);if(!fresh.length)fresh=items.map(function(_,k){return k;}).filter(function(k){return key(items[k])!==seen[seen.length-1];});return fresh[Math.floor(Math.random()*fresh.length)];}function keep(c){var t=key(items[c]);seen=seen.filter(function(x){return x!==t;});seen.push(t);seen=seen.slice(-R);try{localStorage.setItem(K,JSON.stringify(seen));}catch(e){}}function show(c){items.forEach(function(li,k){li.hidden=k!==c;li.classList.toggle('is-on',k===c);});keep(c);}list.setAttribute('aria-live','off');s.classList.add('is-single');show(pick());list.setAttribute('aria-live','polite');btn.hidden=false;btn.addEventListener('click',function(){show(pick());});})();</script>`;
