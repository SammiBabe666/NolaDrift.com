// ─────────────────────────────────────────────────────────────
// THE SCRIPTORIUM (/scriptorium/): hum, and it becomes a GRAVEDRIFT pattern.
//
//   public/js/scriptorium-core.js   listening to a voice, steps, GRAVEDRIFT's pattern bytes and the
//                                   FM-1's backup commands. No page in it: scripts/scriptorium-check.mjs tests it
//   public/js/scriptorium.js        the page
//   public/css/scriptorium.css      its look, every rule under .scr
//
// Everything happens in the visitor's browser. A voice or a pattern is never uploaded.
// The pattern bytes must stay the same as firmware/src/bank_store.c (bk_pack) in the gravedrift repository.
// ─────────────────────────────────────────────────────────────

import { url, ver, pageHero, ext } from './lib.mjs';

export const scriptoriumPage = () => ({
  path: '/scriptorium/',
  sources: ['src/scriptorium.mjs', 'public/js/scriptorium.js', 'public/js/scriptorium-core.js'],
  title: 'The Scriptorium',
  description: 'Hum a melody, shape it on a simple grid, and send it to an M-VAVE FM-1 running GRAVEDRIFT, Nola Drift’s free firmware. Free, in your browser.',
  bodyClass: 'scriptorium-body',
  head: `<link rel="stylesheet" href="${url('/css/scriptorium.css')}?v=${ver('/css/scriptorium.css')}">`,
  body: `
${pageHero({ eyebrow: 'for GRAVEDRIFT on the M-VAVE FM-1', mark: 'descent', title: 'The Scriptorium', lede: 'Hum it. It becomes steps your machine can play.' })}
<div class="scr">
<noscript><p class="scr-card">The Scriptorium needs JavaScript to listen and write.</p></noscript>
<section class="scr-card" id="scr-in">
  <h2><i>i.</i> Hum it in</h2>
  <div id="scr-voice" class="scr-cols">
    <div class="scr-wide" style="display:flex;flex-direction:column;gap:14px">
      <canvas id="scr-wave" role="img" aria-label="The shape of your recording"></canvas>
      <p class="scr-say" id="scr-heard" role="status">Pick a track below, press Record, and hum after four clicks.</p>
      <div id="scr-lights" aria-hidden="true" hidden><i></i><i></i><i></i><i></i></div>
      <div class="scr-row"><button id="scr-rec" class="scr-red">Record on Track 1</button><button id="scr-hearTake" hidden>Play my voice back</button><label class="scr-file">Use a recording<input id="scr-voiceFile" type="file" accept="audio/*,.m4a,.mp3,.wav,.aif,.aiff,.caf"></label></div>
    </div>
    <div class="scr-side" style="flex-basis:370px">
      <div class="scr-set"><span>Speed (BPM)</span><span class="scr-row"><button class="scr-sq" id="scr-slower" aria-label="Slower">−</button><b id="scr-bpm">84</b><button class="scr-sq" id="scr-faster" aria-label="Faster">+</button><button id="scr-tap">Tap</button></span></div>
      <div class="scr-set" id="scr-lenRow"><span>How long</span><span class="scr-row" id="scr-lens"></span></div>
      <div class="scr-set"><span>Keep the beat</span><span class="scr-row"><button id="scr-beat-light">Lights</button><button id="scr-beat-sound">Click</button><button id="scr-beat-off">Off</button></span></div>
      <p class="scr-tip" id="scr-beatTip"></p>
      <div class="scr-set"><span>Play my other tracks too</span><button id="scr-back" aria-pressed="true">On</button></div>
      <div class="scr-set"><span>Humming</span><span class="scr-row"><button id="scr-smooth">Smooth</button><button id="scr-fine">Quick notes</button></span></div>
      <div class="scr-set" id="scr-micRow" hidden><label for="scr-mic">Microphone</label><select id="scr-mic" style="width:190px"></select></div>
      <p class="scr-tip">Smooth keeps slides and wobbles as one note. For fast parts, sing “da da da” and pick Quick notes: it listens to the same take again. Wear headphones, with a wire if you can. No reverb.</p>
    </div>
  </div>
</section>
<section class="scr-card">
  <h2><i>ii.</i> Shape it</h2>
  <div class="scr-row scr-between"><div class="scr-row" id="scr-tracks"></div><div class="scr-row"><button id="scr-undo">Undo</button><button id="scr-play" class="scr-main" style="min-width:140px">▶ Hear it</button></div></div>
  <div id="scr-scroll"><div id="scr-grid"></div></div>
  <div class="scr-row scr-between"><span class="scr-tip" style="flex:1 1 300px">Click a square to add a note, and drag to make it longer. Click a note to take it away.</span><div class="scr-row" id="scr-pages"></div></div>
  <div class="scr-row" style="margin-top:14px"><button id="scr-longer">Longer</button><button id="scr-shorter">Shorter</button><button id="scr-up">All higher</button><button id="scr-down">All lower</button><button id="scr-early">All earlier</button><button id="scr-late">All later</button><button id="scr-clear">Empty this track</button></div>
  <div class="scr-cols" style="margin-top:26px;padding-top:22px;border-top:1px solid var(--line)">
    <div class="scr-side" style="gap:8px"><p style="color:#eeebf4">The notes</p><div class="scr-row"><button id="scr-fit">Fitted together</button><button id="scr-raw">Exactly as I hummed</button></div><p class="scr-tip" id="scr-fitTip"></p></div>
    <div class="scr-side" style="gap:8px"><p style="color:#eeebf4">The timing</p><div class="scr-row"><button id="scr-tight">Right on the steps</button><button id="scr-loose">Loose, like I did it</button></div><p class="scr-tip" id="scr-timeTip"></p></div>
  </div>
</section>
<section class="scr-card">
  <h2><i>iii.</i> Send it</h2>
  <div class="scr-cols">
    <div class="scr-wide" style="flex-basis:300px"><div class="scr-row" id="scr-banks" style="flex-wrap:nowrap"></div><div id="scr-slots"></div></div>
    <div class="scr-side">
      <p class="scr-say" id="scr-sendSay" role="status"></p>
      <div class="scr-bar" id="scr-bar" hidden><div></div></div>
      <button id="scr-connect" class="scr-main">Connect my FM-1</button>
      <select id="scr-port" hidden aria-label="Choose the FM-1"></select>
      <label id="scr-allRow" class="scr-tip" hidden><input type="checkbox" id="scr-all" checked> <span></span></label>
      <button id="scr-send" class="scr-main" hidden></button><button id="scr-no" hidden>No, leave it</button><button id="scr-putBack" hidden></button>
      <div id="scr-how" class="scr-tip" hidden></div>
      <div class="scr-row"><button id="scr-save">Save as a file</button><label class="scr-file">Open a saved file<input id="scr-open" type="file" accept=".json"></label></div>
      <p class="scr-tip">On the FM-1, save what you're working on and press STOP before you connect: connecting stops it if it's playing. Only the notes are sent, never the sounds or the BPM.</p>
    </div>
  </div>
</section>
<div class="scr-foot scr-tip">
<p>Before the first time, save a backup in the ${ext('https://sammibabe666.github.io/gravedrift/webapp/editor/', 'GRAVEDRIFT editor')}. Needs GRAVEDRIFT 3 or later; it is working on Nola Drift’s own FM-1, one unit so far. Close the editor before you connect here.</p>
<p>Your voice, your files and your patterns stay in your browser and are never uploaded.</p>
<p>Free and unofficial, as is and without warranty. Not affiliated with M-VAVE. New to it? <a href="${url('/workshop/')}#gravedrift">Read about GRAVEDRIFT</a>. It talks to the FM-1 with the backup commands of ${ext('https://github.com/hugelton/Felucca', 'Felucca')} by Leo Kuroshita, GPL-3.0.</p>
</div>
</div>`,
  scripts: `<script src="${url('/js/scriptorium-core.js')}?v=${ver('/js/scriptorium-core.js')}" defer></script>
<script src="${url('/js/scriptorium.js')}?v=${ver('/js/scriptorium.js')}" defer></script>`,
});
