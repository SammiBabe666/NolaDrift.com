/* The Scriptorium (/scriptorium/), the page: recording, the grid, and the FM-1 over USB.
 * SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 Nola Drift */
(() => {
  "use strict";
  const Core = Scriptorium;
  const $ = (id) => document.getElementById("scr-" + id), { clamp, NSTEP } = Core, MAXS = 16 * NSTEP, BLACK = [1, 3, 6, 8, 10];
  const S = { tracks: [[], [], [], []], total: 32, bpm: 84, sel: 0, page: 0, mode: "fit", loose: false, fine: false, beat: "light", back: true, slot: 2 };
  let failed = false, past = [], last = null, take = null, range = null, dev = null, used = null, asked = false, undoSend = null, busy = false, sentTo = null;
  const sec = () => S.page >> 2, secs = () => Math.ceil(S.total / NSTEP), secLen = () => Math.min(NSTEP, S.total - sec() * NSTEP), stepSec = () => 15 / S.bpm;
  const show = (e) => (S.mode === "raw" && e.notes.some((n) => n.raw !== undefined) ? { ...e, notes: uniq(e.notes.map((n) => ({ ...n, m: n.raw ?? n.m }))) } : e);
  const uniq = (q) => q.filter((n, i) => q.findIndex((x) => x.m === n.m) === i);
  const seen = (t) => S.tracks[t].map(show);
  const keep = () => { past.push(JSON.stringify([S.tracks, S.total])); if (past.length > 60) past.shift(); };
  const changed = () => { asked = false; failed = false; sentTo = null; try { localStorage.setItem("nd_scriptorium", JSON.stringify(pick())); } catch (e) { /* private window */ } draw(); };
  const pick = () => ({ v: 1, tracks: S.tracks, total: S.total, bpm: S.bpm, mode: S.mode, loose: S.loose });
  /* a saved file, every value inside its range */
  function take_in(o) {
    if (!o || !Array.isArray(o.tracks) || o.tracks.length !== 4) throw new Error("That isn't a file saved from here.");
    const int = (v, a, b, d) => (Number.isFinite(v) ? clamp(Math.round(v), a, b) : d);
    const tracks = o.tracks.map((t) => { let end = 0; return (Array.isArray(t) ? t : []).map((e) => ({ s: int(e.s, 0, MAXS - 1, 0), l: int(e.l, 1, MAXS, 1), nudge: int(e.nudge, -8, 7, 0), vel: int(e.vel, 1, 127, 96),
      notes: (Array.isArray(e.notes) ? e.notes : []).slice(0, 4).map((n) => ({ m: int(n.m, 0, 127, 60), ...(Number.isFinite(n.raw) ? { raw: int(n.raw, 0, 127, 60), fit: int(n.fit, 0, 127, 60) } : {}) })) }))
      .filter((e) => e.notes.length).sort((a, b) => a.s - b.s).filter((e) => { const ok = e.s >= end; if (ok) end = e.s + e.l; return ok; }); });
    S.tracks = tracks; S.total = int(o.total / 16, 1, MAXS / 16, 2) * 16; S.bpm = int(o.bpm, 40, 240, 84); S.mode = o.mode === "raw" ? "raw" : "fit"; S.loose = !!o.loose; S.page = 0; range = null; last = null;
  }

  /* ---------- sound ---------- */
  let ac = null, playing = null, micOpen = false;
  // an iPhone that had its microphone open plays everything from the small speaker by the ear, until it is told this is playback
  const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* other browsers have no such thing */ } };
  const audio = () => { if (!micOpen) session("playback"); ac = ac || new AudioContext({ latencyHint: "interactive" }); if (ac.state !== "running") ac.resume(); return ac; };
  function tone(m, at, len, t, out) {
    const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), hz = 440 * 2 ** ((m - 69) / 12);
    o.type = "triangle"; o.frequency.value = hz; f.type = "lowpass"; f.frequency.value = Math.min(6000, hz * 5 + 300);
    const v = [0.2, 0.2, 0.13, 0.13][t] * (hz < 130 ? 1.7 : 1);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.012); g.gain.setValueAtTime(v, Math.max(at + 0.013, at + len - 0.02)); g.gain.linearRampToValueAtTime(0, at + len + 0.05);
    o.connect(f); f.connect(g); g.connect(out || ac.destination); o.start(at); o.stop(at + len + 0.08);
  }
  function tick(at, loud, out) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = loud ? 1760 : 1320; g.gain.setValueAtTime(loud ? 0.35 : 0.22, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.04); o.connect(g); g.connect(out || ac.destination); o.start(at); o.stop(at + 0.05); }
  function lay(t, k, s, at, out, st) { for (const e of Core.section(seen(t), k)) if (e.s === s) for (const n of e.notes) tone(n.m, Math.max(ac.currentTime, at + (S.loose ? e.nudge / 16 * st : 0)), Math.min(e.l, NSTEP) * st * 0.96, t, out); }
  // a take as an ordinary sound file, as loud as a song however quiet the microphone was: its loud parts to nearly full, rounded off softly
  // (a phone's small speaker needs that to carry a low hum). A file, not Web Audio: an iPhone plays it like a voice memo, whatever its microphone did before
  function loudFile(buf) {
    const d = buf.getChannelData(0), sr = buf.sampleRate, N = d.length, w = Math.max(1, Math.round(sr * 0.05)), k = Math.exp(-2 * Math.PI * 60 / sr), x = new Float32Array(N), loud = [];
    let was = 0, y = 0; for (let i = 0; i < N; i++) { const v = Number.isFinite(d[i]) ? d[i] : 0; y = k * (y + v - was); was = v; x[i] = y; }
    for (let i = 0; i < N; i += w) { const n = Math.min(w, N - i); let q = 0; for (let j = i; j < i + n; j++) q += x[j] * x[j]; loud.push(Math.sqrt(q / n)); }
    loud.sort((a, b) => a - b); const g = clamp(0.8 / Math.max(loud[Math.floor(loud.length * 0.9)] || 0, 1e-5), 1, 400);
    const v = new DataView(new ArrayBuffer(44 + N * 2)), word = (at, t) => { for (let i = 0; i < 4; i++) v.setUint8(at + i, t.charCodeAt(i)); };
    word(0, "RIFF"); v.setUint32(4, 36 + N * 2, true); word(8, "WAVE"); word(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); word(36, "data"); v.setUint32(40, N * 2, true);
    for (let i = 0; i < N; i++) v.setInt16(44 + i * 2, Math.round(Math.tanh(x[i] * g) * 29000), true);
    return v.buffer;
  }
  function stop() { if (!playing) return; clearInterval(playing.timer); const g = playing.out.gain; g.setTargetAtTime(0, ac.currentTime, 0.015); const o = playing.out; setTimeout(() => o.disconnect(), 200); playing = null; $("play").textContent = "▶ Hear it"; mark(-1); }
  function start() {
    hush(); audio(); const out = ac.createGain(); out.connect(ac.destination); const k = sec();
    const p = playing = { out, k, step: 0, at: ac.currentTime + 0.08, seen: [] };
    const run = () => { while (p.at < ac.currentTime + 0.12) { const st = stepSec(); for (let t = 0; t < 4; t++) lay(t, k, p.step, p.at, out, st); p.seen.push([p.at, p.step]); p.at += st; p.step = (p.step + 1) % secLen(); } };
    p.timer = setInterval(run, 25); run(); $("play").textContent = "■ Stop";
    const look = () => { if (playing !== p) return; let s = null; while (p.seen.length && p.seen[0][0] <= ac.currentTime) s = p.seen.shift()[1]; if (s !== null) { const pg = k * 4 + (s >> 4); if (S.page !== pg) { S.page = pg; draw(); } mark(s & 15); } requestAnimationFrame(look); };
    requestAnimationFrame(look);
  }

  /* ---------- the grid ---------- */
  let cells = [], nums = [], drawn = "";
  function wantRange() {
    const all = seen(S.sel).flatMap((e) => e.notes.map((n) => n.m)), lo = Math.min(...all), hi = Math.max(...all);
    if (!range || range.t !== S.sel) range = all.length ? { t: S.sel, lo, hi } : { t: S.sel, lo: 53, hi: 71 };
    if (all.length) { range.lo = Math.min(range.lo, lo - 1); range.hi = Math.max(range.hi, hi + 1); }
    while (range.hi - range.lo < 18) { if (range.lo > 0) range.lo--; if (range.hi < 127) range.hi++; }
    range.lo = clamp(range.lo, 0, 109); range.hi = clamp(range.hi, 18, 127);
  }
  function drawGrid() {
    wantRange(); const key = [range.lo, range.hi, S.page].join(), G = $("grid"), off = S.page * 16;
    if (key !== drawn) {
      drawn = key; cells = []; nums = []; G.textContent = "";
      for (let m = range.hi; m >= range.lo; m--) {
        const b = BLACK.includes(m % 12), k = document.createElement("span"); k.className = "scr-key" + (b ? " b" : ""); k.textContent = m === range.hi || (m === range.hi - 1 && BLACK.includes(range.hi % 12)) ? (b ? "" : "higher") : m === range.lo || (m === range.lo + 1 && BLACK.includes(range.lo % 12)) ? (b ? "" : "lower") : ""; G.append(k);
        for (let c = 0; c < 16; c++) { const x = document.createElement("button"); x.dataset.s = off + c; x.dataset.m = m; x.setAttribute("aria-label", "Step " + (off + c + 1) + ", key " + (m - range.lo + 1) + " from the bottom"); G.append(x); cells.push(x); }
      }
      G.append(document.createElement("span"));
      for (let c = 0; c < 16; c++) { const n = document.createElement("span"); n.className = "scr-n"; n.textContent = off + c + 1; G.append(n); nums.push(n); }
    }
    const mine = new Map(), ghost = new Set();
    for (let t = 0; t < 4; t++) for (const e of seen(t)) for (let s = Math.max(e.s, off); s < Math.min(e.s + e.l, off + 16); s++) for (const n of e.notes) t === S.sel ? mine.set(s + ":" + n.m, (s === e.s ? " h" : "") + (s < e.s + e.l - 1 ? " t" : "")) : ghost.add(s + ":" + n.m);
    for (const x of cells) {
      const id = x.dataset.s + ":" + x.dataset.m, on = mine.get(id), dead = +x.dataset.s >= S.total;
      x.className = "scr-c" + (((+x.dataset.s >> 2) & 1) ? " k" : "") + (on !== undefined ? " on" + on : ghost.has(id) ? " g" : ""); x.setAttribute("aria-pressed", on !== undefined); x.disabled = dead;
    }
  }
  function mark(c) { for (const x of cells) x.classList.toggle("now", (+x.dataset.s & 15) === c); nums.forEach((n, i) => n.classList.toggle("now", i === c)); }
  const edit = (f) => { S.tracks[S.sel] = f(S.tracks[S.sel].map((e) => ({ ...show(e), notes: show(e).notes.map((n) => ({ m: n.m })) }))); };
  const has = (s, m) => { const e = Core.eventAt(seen(S.sel), s); return e && e.notes.some((n) => n.m === m) ? e : null; };
  const poke = (m) => { if (playing) return; audio(); tone(m, ac.currentTime + 0.01, 0.25, S.sel); };
  function toggle(s, m) { keep(); const e = has(s, m); if (e) edit((t) => Core.remove(t, s, m)); else { edit((t) => Core.place(t, s, m)); poke(m); last = s; } changed(); }
  let drag = null, mouse = false;
  $("grid").addEventListener("pointerdown", (ev) => {
    mouse = ev.pointerType !== "touch"; const x = ev.target.closest(".scr-c"); if (!x || !mouse || ev.button || x.disabled) return;
    const s = +x.dataset.s, m = +x.dataset.m, e = has(s, m); keep(); ev.preventDefault(); x.focus({ preventScroll: true });
    if (e) drag = { from: e.s, s, m, old: true, moved: false };
    else { edit((t) => Core.place(t, s, m)); poke(m); drag = { from: s, s, m, moved: false }; changed(); }
    last = drag.from;
  });
  addEventListener("pointermove", (ev) => {
    if (!drag) return; const x = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.(".scr-c"); if (!x) return;
    const s = +x.dataset.s; if (s === drag.s && !drag.moved) return; if (s < drag.from || s === drag.to) return;
    drag.moved = true; drag.to = s; edit((t) => Core.stretch(t, drag.from, s, S.total)); changed();
  });
  addEventListener("pointerup", () => { if (!drag) return; const d = drag; drag = null; if (d.old && !d.moved) { edit((t) => Core.remove(t, d.s, d.m)); changed(); } });
  addEventListener("pointercancel", () => { drag = null; });
  $("grid").addEventListener("click", (ev) => { const x = ev.target.closest(".scr-c"); if (x && (!mouse || ev.detail === 0)) toggle(+x.dataset.s, +x.dataset.m); });

  /* ---------- drawing the rest ---------- */
  const press = (el, on) => el.setAttribute("aria-pressed", !!on);
  function buttons(box, list) {                              // the same buttons kept, so the keyboard's place is not lost
    while (box.children.length > list.length) box.lastChild.remove();
    list.forEach((b, i) => { let el = box.children[i]; if (!el) { el = document.createElement("button"); box.append(el); } if (el.dataset.h !== b.html) { el.innerHTML = b.html; el.dataset.h = b.html; } el.className = b.cls || ""; press(el, b.on); el.onclick = b.go; if (b.name) el.setAttribute("aria-label", b.name); el.disabled = !!b.off; });
  }
  const go = (f) => () => { f(); draw(); };
  function targets() { const n = $("all").checked && secs() > 1 ? secs() : 1; return Array.from({ length: n }, (_, i) => S.slot + i); }
  function draw() {
    drawGrid();
    buttons($("tracks"), S.tracks.map((t, i) => ({ cls: "scr-tr", on: S.sel === i, html: "Track " + (i + 1) + "<small>" + (t.length ? t.length + (t.length > 1 ? " notes" : " note") : "empty") + "</small>", go: go(() => { S.sel = i; last = null; }) })));
    const f = sec() * 4, np = Math.ceil(secLen() / 16), pg = Array.from({ length: np }, (_, i) => ({ html: (f + i) * 16 + 1 + "–" + (f + i + 1) * 16, on: S.page === f + i, go: go(() => { stop(); S.page = f + i; }) }));
    if (secs() > 1) { pg.unshift({ html: "←", name: "The part before", off: !sec(), go: go(() => { stop(); S.page = (sec() - 1) * 4; }) }); pg.push({ html: "→ part " + (sec() + 1) + " of " + secs(), name: "The next part", off: sec() + 1 >= secs(), go: go(() => { stop(); S.page = (sec() + 1) * 4; }) }); }
    buttons($("pages"), pg);
    $("lenRow").hidden = S.total > NSTEP;
    buttons($("lens"), [16, 32, 48, 64].map((n) => ({ html: String(n), name: n + " steps", on: S.total === n, go: () => { stop(); keep(); S.total = n; S.page = Math.min(S.page, n / 16 - 1); changed(); } })));
    $("bpm").textContent = S.bpm; if (!rec) $("rec").textContent = "Record on Track " + (S.sel + 1);
    for (const b of ["light", "sound", "off"]) press($("beat-" + b), S.beat === b); $("beatTip").textContent = BEAT[S.beat]; press($("back"), S.back); $("back").textContent = S.back ? "On" : "Off";
    press($("fit"), S.mode === "fit"); press($("raw"), S.mode === "raw"); press($("smooth"), !S.fine); press($("fine"), S.fine); press($("tight"), !S.loose); press($("loose"), S.loose);
    $("fitTip").textContent = S.mode === "fit" ? "Notes you hummed a little off move to the nearest key that sounds right with the rest." : "Each note goes to the key nearest to where your voice landed.";
    $("timeTip").textContent = S.loose ? "Notes keep a little of your early and late." : "Every note lands exactly on its step.";
    $("undo").disabled = !past.length; $("longer").disabled = $("shorter").disabled = last === null || !S.tracks[S.sel].some((e) => e.s === last); $("clear").disabled = !S.tracks[S.sel].length;
    drawSend();
  }
  function drawSend() {
    const T = targets(), bank = S.slot >> 4, any = S.tracks.some((t) => t.some((e) => e.s < S.total));
    buttons($("banks"), [0, 1, 2, 3].map((b) => ({ html: "ABCD"[b], name: "Bank " + "ABCD"[b], on: bank === b, go: go(() => { S.slot = b * 16 + (S.slot & 15); asked = failed = false; }) })));
    buttons($("slots"), Array.from({ length: 16 }, (_, i) => { const id = bank * 16 + i, full = used && used.has(id); return { html: Core.label(id) + "<small>" + (used ? (full ? "saved" : "empty") : "·") + "</small>", cls: full ? "full" : "", on: T.includes(id), go: go(() => { S.slot = id; asked = failed = false; }) }; }));
    $("allRow").hidden = secs() < 2; $("allRow").lastElementChild.textContent = "Send all " + secs() + " parts, one pattern each";
    const name = T.length > 1 ? Core.label(T[0]) + " to " + Core.label(Math.min(63, T[T.length - 1])) : Core.label(T[0]), over = T[T.length - 1] > 63, full = used ? T.filter((i) => used.has(i)) : [];
    $("connect").hidden = !!dev || !navigator.requestMIDIAccess; $("send").hidden = !dev || !used; $("no").hidden = !asked; $("send").disabled = busy || !any || over; $("connect").disabled = busy;
    $("send").textContent = asked ? "Yes, replace " + full.map(Core.label).join(", ") : "Send to " + name; $("send").className = asked ? "scr-red" : "scr-main";
    $("putBack").hidden = !undoSend || !dev || busy; if (undoSend) $("putBack").textContent = "Undo: put back what was in " + [...undoSend.keys()].map(Core.label).join(", ");
    if (!busy && !failed) $("sendSay").textContent = !dev ? navigator.requestMIDIAccess ? "Plug in your FM-1 by USB and connect." : "Sending needs Chrome or Edge on a computer. From here, save it as a file, then open that file there." : over ? "There isn't room for all the parts after " + Core.label(S.slot) + "." : sentTo ? sentTo : !any ? "There are no notes to send yet." : asked ? "Replace what is in " + full.map(Core.label).join(", ") + "?" : full.length ? full.map(Core.label).join(", ") + (full.length > 1 ? " have patterns already." : " has a pattern already.") + " I'll ask before replacing." : name + (T.length > 1 ? " are empty and ready." : " is empty and ready.");
    $("sendSay").classList.toggle("scr-err", failed); $("how").hidden = !sentTo;
  }

  /* ---------- a voice ---------- */
  let rec = null;
  const BEAT = { light: "Watch the four lights. The click stops when you start humming, so it stays out of your recording.", sound: "Only with headphones on. Through speakers, the microphone records the click too.", off: "Hum freely, and I'll guess your speed afterwards." };
  const lamp = (n) => { [...$("lights").children].forEach((x, i) => { x.className = i === n ? "lit" : ""; }); };   // the beat to watch: 0-3, or -1 for none
  const at16k = async (buf) => { const n = Math.max(1, Math.ceil(buf.duration * 16000)), o = new OfflineAudioContext(1, n, 16000), s = o.createBufferSource(); s.buffer = buf; s.connect(o.destination); s.start(); return (await o.startRendering()).getChannelData(0); };
  function wave(x, notes = [], sr = 16000) {
    const c = $("wave"), w = c.width = c.clientWidth * devicePixelRatio, h = c.height = 116 * devicePixelRatio, g = c.getContext("2d"), n = Math.floor(w / (5 * devicePixelRatio)); let top = 0.01; const v = [];
    for (let i = 0; i < n; i++) { let m = 0; for (let k = Math.floor(i * x.length / n); k < (i + 1) * x.length / n; k++) m = Math.max(m, Math.abs(x[k] || 0)); v.push(m); top = Math.max(top, m); }
    v.forEach((m, i) => { const t = (i + 0.5) * x.length / n / sr, on = notes.some((q) => t >= q.t && t <= q.e), y = Math.max(2, m / top * h * 0.86); g.fillStyle = on ? "#b3a6c9" : "#4a4658"; g.fillRect(i * w / n, (h - y) / 2, w / n * 0.62, y); });
  }
  function putTake(first) {                                  // take: { notes (seconds), free, sel, k, len }
    const { sel, k } = take, st = take.bpm && !take.free ? take.bpm : S.bpm; if (first) keep();
    const others = S.tracks.flatMap((t, i) => (i === sel ? [] : t.flatMap((e) => e.notes.map((n) => ({ m: n.m, w: Math.min(1, e.l * 15 / S.bpm) })))));
    let q = Core.toSteps(Core.fitNotes(take.notes, others, take.along), st, true), end = take.free ? MAXS - k * NSTEP : take.len;
    if (take.free) { const z = q[0].t; q = q.map((n) => ({ ...n, t: n.t - z, e: n.e - z })); }
    q = q.filter((n) => n.t > -0.6 && Math.round(n.t) < end).map((n) => ({ ...n, m: n.fit, raw: clamp(n.raw, 0, 127), fit: clamp(n.fit, 0, 127), vel: 96, e: Math.min(n.e, end) }));
    const ev = Core.toEvents(q).map((e) => ({ ...e, s: e.s + k * NSTEP })), a = k * NSTEP, b = take.free ? Infinity : a + NSTEP;
    if (take.free) { const need = Math.ceil(Math.max(1, ...ev.map((e) => e.s + e.l)) / 16) * 16; if (first || take.grew) { S.total = clamp(Math.max(need, first ? S.tracks.some((t, i) => i !== sel && t.length) ? S.total : 16 : 16, ...S.tracks.filter((_, i) => i !== sel).flat().map((e) => Math.ceil((e.s + e.l) / 16) * 16)), 16, MAXS); take.grew = true; } }
    S.tracks[sel] = [...S.tracks[sel].filter((e) => e.s < a || e.s >= b), ...ev].sort((x, y) => x.s - y.s); take.sig = JSON.stringify(S.tracks[sel]);
    S.sel = sel; if (first) { S.page = k * 4; range = null; last = null; } changed(); return ev.length;
  }
  const untouched = () => take && take.free && take.sig === JSON.stringify(S.tracks[take.sel]);
  let again = null;
  function listen(x, shift, o, re) {
    again = [x, shift, o]; const notes = Core.hearNotes(x, S.fine); wave(x, notes); take = null;
    if (!notes.length) { $("heard").textContent = "I couldn't hear any clear notes. Try a little louder and closer."; return; }
    take = { ...o, notes: notes.map((n) => ({ ...n, t: n.t - shift, e: n.e - shift })) }; let guessed = "";
    if (o.free && !re) { const b = Core.guessBpm(notes); if (b) { S.bpm = b; guessed = " My guess at the speed is " + b + " BPM: change it if the notes land in odd places."; } }
    const n = putTake(true); $("heard").textContent = n ? "I heard " + n + (n > 1 ? " notes. They're" : " note. It's") + " on Track " + (o.sel + 1) + " below." + guessed : "I heard you, but not inside the loop. Start humming right after the four clicks.";
  }
  const WORKLET = "registerProcessor('tape', class extends AudioWorkletProcessor { process(i) { const c = i[0] && i[0][0]; if (c) this.port.postMessage([currentFrame, c.slice()]); return true; } });";
  async function record() {
    stop(); audio(); const btn = $("rec"); btn.disabled = true; let stream;
    hush();
    micOpen = true; session("play-and-record");
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: $("mic").value ? { exact: $("mic").value } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (e) { micOpen = false; session("playback"); btn.disabled = false; $("heard").textContent = e && e.name === "NotFoundError" ? "I can't find a microphone." : e && e.name === "NotAllowedError" ? "Chrome needs your OK to use the microphone. Look for the microphone sign at the top of the window." : "This browser can't open the microphone here. Open this page in Chrome."; return; }
    try { const cur = stream.getAudioTracks()[0].getSettings().deviceId, list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput"); $("mic").textContent = ""; for (const d of list) $("mic").add(new Option(d.label || "Microphone", d.deviceId, false, d.deviceId === cur)); $("micRow").hidden = list.length < 2; } catch (e) { /* the list is only a help */ }
    await ac.resume();
    const src = ac.createMediaStreamSource(stream), quiet = ac.createGain(), chunks = []; quiet.gain.value = 0; quiet.connect(ac.destination); let node;
    try { const url = URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" })); if (!ac.tape) { await ac.audioWorklet.addModule(url); ac.tape = true; } node = new AudioWorkletNode(ac, "tape"); node.port.onmessage = (e) => chunks.push(e.data); }
    catch (e) { node = ac.createScriptProcessor(1024, 1, 1); node.onaudioprocess = (ev) => chunks.push([Math.round(ev.playbackTime * ac.sampleRate) - 2048, ev.inputBuffer.getChannelData(0).slice()]); }
    src.connect(node); node.connect(quiet);
    const out = ac.createGain(); out.connect(ac.destination); const st = stepSec(), k = sec(), len = secLen(), beat = S.beat, t0 = ac.currentTime + 0.25 + 16 * st, end = t0 + len * st, sel = S.sel;
    for (let i = 0; i < 4; i++) tick(t0 - (4 - i) * 4 * st, !i, out);
    if (S.beat === "sound") for (let i = 0; i < len; i += 4) tick(t0 + i * st, !(i % 16), out);
    const along = S.back && S.tracks.some((t, i) => i !== sel && Core.section(t, k).length); if (S.back) for (let t = 0; t < 4; t++) if (t !== sel) for (let s = 0; s < len; s++) lay(t, k, s, t0 + s * st, out, st);
    const lag = (ac.outputLatency || ac.baseLatency || 0) + (stream.getAudioTracks()[0].getSettings().latency || 0.01);
    btn.disabled = false; btn.textContent = "Stop"; $("lights").hidden = beat === "off"; const r = rec = {}; S.page = k * 4; drawGrid();
    r.finish = async (early) => {
      if (rec !== r) return; rec = null; const stopAt = Math.min(ac.currentTime, end + 0.4); mark(-1); lamp(-1); $("lights").hidden = true; stream.getTracks().forEach((t) => t.stop()); micOpen = false; session("playback"); src.disconnect(); node.disconnect(); quiet.disconnect(); out.gain.value = 0; setTimeout(() => out.disconnect(), 100); draw();
      if (early && stopAt < t0 + st) { $("heard").textContent = "Stopped. Nothing was changed."; return; }
      const sr = ac.sampleRate, a = Math.round((t0 - 0.15) * sr), n = Math.max(1, Math.round((stopAt - t0 + 0.15) * sr)), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
      for (const [f, c] of chunks) { const o = f - a; for (let i = Math.max(0, -o); i < c.length && o + i < n; i++) d[o + i] = c[i]; }
      heardBuf = b; $("hearTake").hidden = false; $("heard").textContent = "Writing it down…"; const x = await at16k(b); setTimeout(() => listen(x, 0.15 + lag, { free: beat === "off" && !along, along, sel, k, len, bpm: Math.round(15 / st) }), 20);
    };
    const look = () => { if (rec !== r) return; const now = ac.currentTime, q = Math.floor((now - t0) / (4 * st)); lamp(now < end && q >= -4 ? (q + 4) % 4 : -1); if (now < t0) $("heard").textContent = "Ready… " + clamp(Math.ceil((t0 - now) / (4 * st)), 1, 4); else { const s = Math.floor((now - t0) / st); $("heard").textContent = "Hum now."; if (s < len) { const pg = k * 4 + (s >> 4); if (S.page !== pg) { S.page = pg; drawGrid(); } mark(s & 15); } } if (now > end + 0.4) r.finish(false); else setTimeout(look, 30); };
    look();
  }
  let heardBuf = null, heardSrc = null;
  async function voiceFile(file) {
    hush(); stop(); audio(); $("heard").textContent = "Listening to " + file.name + "…";
    let b; try { b = await ac.decodeAudioData(await file.arrayBuffer()); } catch (e) { $("heard").textContent = "I couldn't open that recording. Voice Memos (.m4a), .wav and .mp3 should work."; return; }
    if (b.duration > 180) { $("heard").textContent = "That recording is over 3 minutes. Trim it to the part you want first."; return; }
    heardBuf = b; $("hearTake").hidden = false; const x = await at16k(b); setTimeout(() => listen(x, 0, { free: true, along: false, sel: S.sel, k: 0, len: NSTEP }), 20);
  }

  /* ---------- the FM-1 ---------- */
  let access = null;
  const fail = (e) => { failed = true; $("sendSay").textContent = e && e.message ? e.message : String(e); };
  async function work(f) { busy = true; failed = false; $("bar").hidden = false; bar(0); drawSend(); try { await f(); } catch (e) { fail(e); } busy = false; $("bar").hidden = true; draw(); }
  const bar = (x) => { $("bar").firstElementChild.style.width = Math.round(x * 100) + "%"; };
  function lost() { if (dev) dev.close(); dev = null; used = null; asked = false; undoSend = null; sentTo = null; }
  async function connect(name) {
    if (!navigator.requestMIDIAccess) { fail(new Error("This browser can't talk to USB music gear. Open this page in Chrome or Edge on a computer.")); return drawSend(); }
    stop(); await work(async () => {
      $("sendSay").textContent = "Looking for your FM-1…";
      if (!access) { try { access = await navigator.requestMIDIAccess({ sysex: true }); } catch (e) { throw new Error("Chrome needs your OK to talk to the FM-1. Press Connect again and choose Allow."); }
        access.onstatechange = (e) => { if (dev && e.port.state === "disconnected" && (e.port === dev.input || e.port === dev.output)) { lost(); if (!busy) { failed = true; $("sendSay").textContent = "The FM-1 was unplugged."; } draw(); } }; }
      const outs = [...access.outputs.values()], ins = [...access.inputs.values()], out = outs.find((o) => (name ? o.id === name : /gravedrift|felucca/i.test(o.name || ""))), inp = out && (ins.find((i) => i.name === out.name) || ins.find((i) => /gravedrift|felucca/i.test(i.name || "")));
      if (!out || !inp) { $("port").hidden = !outs.length; $("port").textContent = ""; $("port").add(new Option("It has another name…", "")); for (const o of outs) $("port").add(new Option(o.name, o.id)); throw new Error("I can't see an FM-1 with GRAVEDRIFT. Check that it's on and the cable is in, then press Connect again."); }
      $("port").hidden = true; await Promise.all([inp.open(), out.open()]); const d = new Core.Device(inp, out);
      try { $("sendSay").textContent = "Reading which patterns are saved…"; used = await d.used(bar); dev = d; } catch (e) { d.close(); throw e; }
      if (used.has(S.slot)) for (let i = 0; i < 64; i++) if (!used.has(i)) { S.slot = i; break; }
    });
  }
  async function send() {
    const T = targets(); if (T.some((i) => used.has(i)) && !asked) { asked = true; failed = false; return drawSend(); }
    asked = false; stop(); const base = T.length > 1 ? 0 : sec();
    await work(async () => {
      const put = new Map(T.map((id, i) => { const k = base + i; return [id, Core.packPattern([0, 1, 2, 3].map((t) => Core.section(seen(t), k)), Math.min(NSTEP, S.total - k * NSTEP), S.loose)]; }));
      $("sendSay").textContent = "Sending. Leave the cable in…"; undoSend = null; undoSend = await dev.store(put, bar); for (const i of T) used.add(i);
      const a = T[0], b = a >> 4, w = (a & 15) + 1; sentTo = (T.length > 1 ? Core.label(a) + " to " + Core.label(T[T.length - 1]) + " are" : Core.label(a) + " is") + " on your FM-1, checked and saved.";
      const chords = seen(0).concat(seen(1), seen(2), seen(3)).some((e) => e.notes.length > 1), li = ["Tap SEQ until BANKS shows.", "Press black key " + (b + 1) + " from the left (bank " + "ABCD"[b] + "), then white key " + w + " from the left (" + Core.label(a) + ").", "If it asks to save first, OCT+ saves what you had and OCT− doesn't.", "Set the BPM to " + S.bpm + " and press PLAY."]; if (chords) li.push("If a chord plays as one note, that track's sound is set to one voice. Set its VOICE to POLY.");
      $("how").innerHTML = "To hear it:<ol>" + li.map((x) => "<li>" + x + "</li>").join("") + "</ol>";
    });
    const x = sentTo; if (x) { sentTo = x; drawSend(); }
  }
  async function putBack() { const u = undoSend; await work(async () => { $("sendSay").textContent = "Putting it back…"; await dev.store(u, bar); for (const [i, b] of u) b ? used.add(i) : used.delete(i); undoSend = null; sentTo = null; }); }

  /* ---------- buttons ---------- */
  const bpm = (v) => { S.bpm = clamp(v, 40, 240); if (untouched()) putTake(false); else changed(); };
  $("slower").onclick = () => bpm(S.bpm - 1); $("faster").onclick = () => bpm(S.bpm + 1);
  let taps = []; $("tap").onclick = () => { const n = performance.now(); if (taps.length && n - taps[taps.length - 1] > 2000) taps = []; taps.push(n); if (taps.length > 8) taps.shift(); if (taps.length > 2) bpm(Math.round(60000 * (taps.length - 1) / (n - taps[0]))); };
  for (const b of ["light", "sound", "off"]) $("beat-" + b).onclick = go(() => { S.beat = b; }); $("back").onclick = go(() => { S.back = !S.back; });
  $("rec").onclick = () => (rec ? rec.finish(true) : record());
  for (const [id, v] of [["smooth", false], ["fine", true]]) $(id).onclick = () => { if (S.fine === v || rec) return; S.fine = v; stop(); if (again) listen(...again, true); draw(); };
  const player = new Audio(); let heardFile = null, heardUrl = "";
  function hush() { if (!heardSrc) return; const s = heardSrc; heardSrc = null; clearTimeout(s.wait); player.pause(); if (s.node) { s.node.onended = null; s.node.stop(); } $("hearTake").textContent = "Play my voice back"; }
  player.onended = hush;
  $("hearTake").onclick = () => {
    if (rec || micOpen) return; if (heardSrc) { hush(); return; }
    stop(); audio(); const s = heardSrc = {}; $("hearTake").textContent = "Stop my voice";
    if (heardFile !== heardBuf) { const file = loudFile(heardBuf); heardFile = heardBuf; if (heardUrl) URL.revokeObjectURL(heardUrl); heardUrl = URL.createObjectURL(new Blob([file], { type: "audio/wav" })); player.src = heardUrl; player.bytes = file; }
    // (a browser that won't play the file: the same sound the other way)
    const other = () => { if (heardSrc !== s || s.node) return; clearTimeout(s.wait); player.pause(); const v = new Int16Array(player.bytes, 44), b = ac.createBuffer(1, v.length, heardBuf.sampleRate), d = b.getChannelData(0); for (let i = 0; i < v.length; i++) d[i] = v[i] / 32768; s.node = ac.createBufferSource(); s.node.buffer = b; s.node.connect(ac.destination); s.node.onended = hush; s.node.start(); };
    player.currentTime = 0; const p = player.play(); if (p) p.catch(other); s.wait = setTimeout(() => { if (!player.currentTime) other(); }, 1500);
  };
  const filed = (id, f) => { $(id).onchange = async (e) => { const x = e.target.files[0]; e.target.value = ""; if (x && !rec) await f(x); }; }; filed("voiceFile", voiceFile);
  filed("open", async (f) => { try { const o = JSON.parse(await f.text()); keep(); stop(); take_in(o); take = null; failed = false; changed(); } catch (e) { past.pop(); fail(new Error("That isn't a file saved from here.")); draw(); } });
  $("save").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(pick())], { type: "application/json" })); a.download = "scriptorium-" + new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-") + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  $("play").onclick = () => (playing ? stop() : rec || start());
  $("undo").onclick = () => { if (!past.length) return; const [t, n] = JSON.parse(past.pop()); S.tracks = t; S.total = n; S.page = Math.min(S.page, n / 16 - 1); last = null; range = null; stop(); changed(); };
  const all = (f) => () => { keep(); S.tracks[S.sel] = f(S.tracks[S.sel]); last = null; range = null; changed(); };
  const move = (d) => all((t) => (t.some((e) => e.notes.some((n) => { const m = n.m + d; return m < 0 || m > 127; })) ? t : t.map((e) => ({ ...e, notes: e.notes.map((n) => ({ m: n.m + d, ...(n.raw !== undefined ? { raw: clamp(n.raw + d, 0, 127), fit: n.fit + d } : {}) })) }))));
  $("up").onclick = move(12); $("down").onclick = move(-12); $("clear").onclick = all(() => []);
  $("early").onclick = all((t) => (t.length && !t[0].s ? t : t.map((e) => ({ ...e, s: e.s - 1 })))); $("late").onclick = all((t) => t.map((e) => ({ ...e, s: e.s + 1 })).filter((e) => e.s < S.total).map((e) => ({ ...e, l: Math.min(e.l, S.total - e.s) })));
  const size = (d) => () => { const e = S.tracks[S.sel].find((x) => x.s === last); if (!e) return; keep(); S.tracks[S.sel] = Core.stretch(S.tracks[S.sel], last, last + e.l - 1 + d, S.total); changed(); };
  $("longer").onclick = size(1); $("shorter").onclick = size(-1);
  for (const [id, f] of [["fit", () => { S.mode = "fit"; }], ["raw", () => { S.mode = "raw"; }], ["tight", () => { S.loose = false; }], ["loose", () => { S.loose = true; }]]) $(id).onclick = () => { f(); range = null; changed(); };
  $("all").onchange = () => { asked = false; draw(); }; $("connect").onclick = () => connect(); $("port").onchange = (e) => e.target.value && connect(e.target.value); $("send").onclick = () => busy || send(); $("no").onclick = go(() => { asked = false; }); $("putBack").onclick = () => busy || putBack();
  addEventListener("dragover", (e) => { e.preventDefault(); $("in").classList.add("over"); }); addEventListener("dragleave", () => $("in").classList.remove("over"));
  addEventListener("drop", (e) => { e.preventDefault(); $("in").classList.remove("over"); const f = e.dataTransfer.files[0]; if (f && !rec) voiceFile(f); });
  addEventListener("beforeunload", (e) => { if (busy) e.preventDefault(); });
  try { const o = localStorage.getItem("nd_scriptorium"); if (o) take_in(JSON.parse(o)); } catch (e) { /* a fresh page */ }
  draw();
})();
