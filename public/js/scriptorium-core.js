/* The Scriptorium (/scriptorium/), the parts with no page: listening to a voice, steps, and GRAVEDRIFT's pattern bytes.
 * SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 Nola Drift. The backup protocol is Felucca's, by Leo Kuroshita (Hügelton Instruments). */
const Scriptorium = (() => {
  const NTRK = 4, NSTEP = 64, HALF = 1920, PAIR = 3840, TIE = 1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- steps ----------
   * a track: [{ s, l, nudge, vel, notes: [{ m, raw, fit }] }], sorted, never overlapping (the machine holds one step at a time) */
  function toEvents(notes) {                                 // [{t, e, m, vel, raw?, fit?}], times in steps
    const at = new Map();
    for (const n of notes) {
      const s = Math.max(0, Math.round(n.t)); if (!at.has(s)) at.set(s, []);
      at.get(s).push(n);
    }
    const keys = [...at.keys()].sort((a, b) => a - b);
    return keys.map((s, i) => {
      let q = at.get(s).slice().sort((a, b) => b.m - a.m).filter((n, j, a) => !j || a[j - 1].m !== n.m);
      if (q.length > 4) q = [q[0], q[1], q[2], q[q.length - 1]];
      const off = q.reduce((x, n) => x + n.t - s, 0) / q.length, stop = Math.max(...q.map((n) => Math.round(n.e)));
      const next = i + 1 < keys.length ? keys[i + 1] : Infinity;
      return { s, l: clamp(stop - s, 1, next - s), nudge: s ? clamp(Math.round(off * 16), -8, 7) : clamp(Math.round(off * 16), 0, 7),
        vel: clamp(Math.round(Math.max(...q.map((n) => n.vel || 96))), 1, 127),
        notes: q.map((n) => ({ m: n.m, ...(n.raw !== undefined ? { raw: n.raw, fit: n.fit } : {}) })) };
    });
  }
  const eventAt = (tr, s) => tr.find((e) => s >= e.s && s < e.s + e.l);
  function place(tr, s, m) {                                 // a new note, one step long; a held one before it stops there
    const out = tr.map((e) => ({ ...e, notes: e.notes.slice() })), e = eventAt(out, s);
    if (e && e.s === s) { if (e.notes.length < 4 && !e.notes.some((n) => n.m === m)) e.notes.push({ m }); return out; }
    if (e) e.l = s - e.s;
    out.push({ s, l: 1, nudge: 0, vel: 96, notes: [{ m }] });
    return out.sort((a, b) => a.s - b.s);
  }
  function remove(tr, s, m) {
    const e = eventAt(tr, s);
    return tr.map((x) => x !== e ? x : { ...x, notes: x.notes.filter((n) => n.m !== m) }).filter((x) => x.notes.length);
  }
  function stretch(tr, s, to, total) {                       // the note that begins at s now ends with step `to`
    const i = tr.findIndex((e) => e.s === s); if (i < 0) return tr;
    const lim = i + 1 < tr.length ? tr[i + 1].s : total;
    return tr.map((e, k) => (k === i ? { ...e, l: clamp(to - s + 1, 1, lim - s) } : e));
  }
  function section(tr, k) {                                  // steps k*64 .. as a pattern's own; a note held over the edge begins again
    const a = k * NSTEP, b = a + NSTEP;
    return tr.filter((e) => e.s < b && e.s + e.l > a).map((e) => {
      const s = Math.max(e.s, a), end = Math.min(e.s + e.l, b);
      return { ...e, s: s - a, l: end - s, nudge: s === e.s && s > a ? e.nudge : s === e.s ? Math.max(0, e.nudge) : 0 };
    });
  }

  /* ---------- listening ---------- */
  function median(a) { const b = Array.from(a).sort((x, y) => x - y), n = b.length; return n ? (n & 1 ? b[n >> 1] : (b[n / 2 - 1] + b[n / 2]) / 2) : 0; }
  /* x: mono, 16 kHz -> [{t, e, p, loud}], seconds and a pitch that may lie between two keys */
  function hearNotes(x0, fine = false, sr = 16000) {
    const x = new Float32Array(x0.length), hp = Math.exp(-2 * Math.PI * 45 / sr);   // rumble and a microphone's steady offset
    for (let i = 1; i < x.length; i++) x[i] = hp * (x[i - 1] + x0[i] - x0[i - 1]);
    const W = 1024, H = 160, N = Math.max(0, Math.floor((x.length - W) / H)), LO = Math.floor(sr / 1050), HI = Math.ceil(sr / 65);
    if (N < 8) return [];
    const env = new Float32Array(N), pit = new Float32Array(N), cla = new Float32Array(N), nsdf = new Float32Array(HI + 2);
    const E = 320;
    for (let f = 0; f < N; f++) {
      const c = f * H + W / 2; let s = 0;
      for (let i = c - E / 2; i < c + E / 2; i++) s += x[i] * x[i];
      env[f] = Math.sqrt(s / E);
    }
    const sorted = Array.from(env).sort((a, b) => a - b), peak = sorted[Math.floor(N * 0.97)], floor = sorted[Math.floor(N * 0.08)];
    const gate = Math.max(0.0012, peak * 0.09, Math.min(floor * 2.2, peak * 0.3));
    const M = W - HI;                                        // the same number of samples at every lag
    for (let f = 0; f < N; f++) {
      if (env[f] < gate * 0.7) continue;
      const o = f * H; let e0 = 0; for (let i = 0; i < M; i++) e0 += x[o + i] * x[o + i];
      let e1 = 0; for (let i = 0; i < M; i++) e1 += x[o + LO - 1 + i] ** 2;
      let top = 0;
      for (let L = LO - 1; L <= HI; L++) {
        let r = 0; for (let i = 0; i < M; i++) r += x[o + i] * x[o + L + i];
        nsdf[L] = 2 * r / (e0 + e1 + 1e-9);
        e1 += x[o + L + M] ** 2 - x[o + L] ** 2;
      }
      for (let L = LO; L < HI; L++) if (nsdf[L] > nsdf[L - 1] && nsdf[L] >= nsdf[L + 1] && nsdf[L] > top) top = nsdf[L];
      if (top < 0.6) continue;
      let seen = false;                                      // the first strong peak, past the first dip: the pitch, not its half
      for (let L = LO; L < HI; L++) {
        if (nsdf[L] < 0.35) seen = true;
        if (seen && nsdf[L] >= top * 0.88 && nsdf[L] > nsdf[L - 1] && nsdf[L] >= nsdf[L + 1]) {
          const a = nsdf[L - 1], b = nsdf[L], c = nsdf[L + 1], k = L + 0.5 * (a - c) / (a - 2 * b + c || 1);
          pit[f] = 69 + 12 * Math.log2(sr / k / 440); cla[f] = b; break;
        }
      }
    }
    const sm = pit.slice();
    for (let f = 2; f < N - 2; f++) if (pit[f]) { const q = [pit[f - 2], pit[f - 1], pit[f], pit[f + 1], pit[f + 2]].filter(Boolean); sm[f] = median(q); }
    const on = (f) => f < N && sm[f] > 0 && env[f] >= gate && cla[f] > 0.6;
    const seg = []; let f = 0;
    while (f < N) {
      if (!on(f)) { f++; continue; }
      const a = f; let gap = 0, last = f, high = env[f]; let why = "end";
      for (f = a + 1; f < N; f++) {
        if (!on(f)) { if (++gap >= 3) break; continue; }
        if (gap && Math.min(env[f - 1], env[f - gap]) < high * 0.45) { why = "again"; break; }   // a "d" shut it for a moment
        gap = 0;
        const cur = median(sm.subarray(Math.max(a, f - 14), f).filter((v) => v > 0));
        if (f - a >= 4) {
          const ahead = []; for (let k = f; k < f + 6; k++) if (on(k)) ahead.push(sm[k]);
          if (ahead.length >= 5 && Math.abs(sm[f] - cur) > 0.65 && ahead.every((v) => Math.sign(v - cur) === Math.sign(sm[f] - cur) && Math.abs(v - cur) > 0.65)) { why = "pitch"; break; }
          let up = 0; for (let k = f + 1; k < Math.min(N, f + 9); k++) up = Math.max(up, env[k]);
          if (env[f] < high * 0.62 && up > env[f] * 1.55 && env[f] <= env[f - 1] && env[f] <= (env[f + 1] ?? 1e9)) { why = "again"; last = Math.max(last, f - 1); break; }
        }
        high = Math.max(high * 0.995, env[f]); last = f;
      }
      seg.push({ a, b: last + 1, why }); f = Math.max(f, last + 1);
    }
    /* a slide between two notes is no note: scraps go to the one they run into */
    for (let i = 0; i < seg.length; i++) {
      const s = seg[i], n = seg[i + 1];
      if (s.b - s.a < 9 && s.why === "pitch" && n && n.a - s.b <= 1) { n.a = s.a; n.slid = true; seg.splice(i--, 1); }
    }
    /* smooth humming: a shake, a wobble or a slide belongs to its note. Only what runs on without a break is joined */
    if (!fine) {
      const mid = (s) => { const n = s.b - s.a; return median(Array.from(sm.subarray(s.a + Math.floor(n * 0.2), Math.max(s.a + 1, s.b - Math.floor(n * 0.15)))).filter((v) => v > 0)); };
      const top = (s) => { let m = 0; for (let k = s.a; k < s.b; k++) m = Math.max(m, env[k]); return m; };
      const runsOn = (p, q) => { if (!p || !q || q.a - p.b > 2) return false; let low = 1e9; for (let k = Math.max(p.a, q.a - 8); k < Math.min(q.b, q.a + 8); k++) { const c = k * H + W / 2; let e = 0; for (let i = c - 96; i < c + 96; i++) e += x[i] * x[i]; low = Math.min(low, Math.sqrt(e / 192)); } return low > 0.2 * Math.min(top(p), top(q)); };
      const join = (i) => { const p = seg[i], q = seg[i + 1]; seg.splice(i, 2, { a: p.a, b: q.b, why: q.why, slid: p.slid }); };
      for (const s of seg) s.p = mid(s);
      for (let more = true; more;) {
        more = false; let best = null;
        for (let i = 0; i + 1 < seg.length; i++) if (runsOn(seg[i], seg[i + 1])) {
          const p = seg[i], q = seg[i + 1], d = Math.abs(p.p - q.p), short = Math.min(p.b - p.a, q.b - q.a);
          const cost = d < 0.8 ? d : short < 20 ? 1 + short / 100 + d / 10 : Infinity;      // the same key, or too short to stand alone
          if (cost < Infinity && (!best || cost < best.cost)) best = { i, cost, slide: d >= 0.8 && p.b - p.a < 20 };
        }
        if (best) { const long = seg[best.i].b - seg[best.i].a > seg[best.i + 1].b - seg[best.i + 1].a ? seg[best.i].p : seg[best.i + 1].p, near = Math.abs(seg[best.i].p - seg[best.i + 1].p) < 0.8; join(best.i); seg[best.i].p = near ? mid(seg[best.i]) : long; more = true; }
      }
    }
    return seg.filter((s) => s.b - s.a >= (fine ? 6 : 9)).map((s) => {
      const len = s.b - s.a, from = s.a + (s.slid ? Math.floor(len * 0.35) : Math.floor(len * 0.2)), to = s.b - Math.floor(len * 0.15);
      const v = Array.from(sm.subarray(from, Math.max(to, from + 1))).filter((q) => q > 0);
      let loud = 0; for (let k = s.a; k < s.b; k++) loud = Math.max(loud, env[k]);
      return { t: (s.a * H + W / 2 - E / 4) / sr, e: (s.b * H + W / 2) / sr, p: s.p || median(v), loud };
    }).filter((n) => n.p > 0);
  }
  /* what fits together: how far the voice sits from the keys, then the seven notes that hold most of it */
  function fitNotes(notes, others = [], sungAlong = false) {
    if (!notes.length) return [];
    let c = 0, s = 0;
    for (const n of notes) { const w = Math.min(1, n.e - n.t), a = 2 * Math.PI * n.p; c += w * Math.cos(a); s += w * Math.sin(a); }
    const tune = sungAlong ? 0 : Math.atan2(s, c) / (2 * Math.PI);
    const set = [0, 2, 4, 5, 7, 9, 11]; let best = null;
    const near = (p, k) => { let r = null; for (let m = Math.floor(p) - 2; m <= Math.ceil(p) + 2; m++) if (set.includes((((m - k) % 12) + 12) % 12) && (r === null || Math.abs(m - p) < Math.abs(r - p))) r = m; return r; };
    for (let k = 0; k < 12; k++) {
      let cost = 0;
      for (const n of notes) cost += Math.min(1, n.e - n.t + 0.1) * Math.abs(near(n.p - tune, k) - (n.p - tune)) ** 1.5;
      for (const o of others) cost += o.w * (near(o.m, k) === o.m ? 0 : 1);
      if (!best || cost < best.cost - 1e-6) best = { k, cost };
    }
    return notes.map((n) => ({ ...n, raw: Math.round(n.p), fit: near(n.p - tune, best.k) }));
  }
  /* seconds -> steps. steady: what a click's delay does to every note alike is taken off, up to half a step */
  function toSteps(notes, bpm, steady) {
    const st = 15 / bpm; let c = 0, s = 0;
    for (const n of notes) { const a = 2 * Math.PI * n.t / st; c += Math.cos(a); s += Math.sin(a); }
    const R = notes.length ? Math.hypot(c, s) / notes.length : 0, off = steady && notes.length > 2 && R > 0.45 ? Math.atan2(s, c) / (2 * Math.PI) : 0;
    const q = notes.map((n) => ({ ...n, t: n.t / st - off, e: n.e / st - off }));
    for (let i = 0; i + 1 < q.length; i++) if (q[i + 1].t - q[i].e < 0.75) q[i].e = q[i + 1].t;   // "da da": no holes between
    return q;
  }
  function guessBpm(notes) {
    if (notes.length < 3) return null;
    let best = null; const t0 = notes[0].t;
    for (let b = 60; b <= 150; b += 0.5) {
      const st = 15 / b; let v = 0;
      for (const n of notes) for (const [k, w] of [[1, 0.35], [2, 0.4], [4, 0.25]]) v += w * Math.cos(2 * Math.PI * (n.t - t0) / st / k);
      v = v / notes.length - 0.25 * Math.log2(b / 92) ** 2;
      if (!best || v > best.v) best = { b, v };
    }
    return Math.round(best.b);
  }

  /* ---------- a pattern, as bank_store.c keeps it (bk_pack) ---------- */
  function packPattern(tracks, len, loose, eng = [0, 0, 0, 0]) {
    const w = [0, 0, 1];
    for (let t = 0; t < NTRK; t++) {
      w.push(eng[t], len + 64, 2 + 64, 0 + 64, 100 + 64, loose ? 0 : 1);     // LEN, DIV 1/16, SWING 0, GATE 100, QUANTIZE
      const st = new Array(NSTEP).fill(null);
      for (const e of tracks[t] || []) {
        if (e.s >= len || !e.notes.length) continue;
        const u = clamp(loose ? e.nudge : 0, -8, 7) & 15;
        st[e.s] = { n: e.notes.slice(0, 4).map((n) => clamp(n.m, 0, 127)), time: 0, vel: e.vel, flags: ((u & 7) << 5) | ((u >> 1) & 4) };
        for (let i = e.s + 1; i < Math.min(len, e.s + e.l); i++) st[i] = { n: [], time: TIE, vel: e.vel, flags: 0 };
      }
      for (let i = 0; i < 8; i++) { let m = 0; for (let b = 0; b < 8; b++) if (st[i * 8 + b]) m |= 1 << b; w.push(m); }
      for (const s of st) if (s) { w.push(s.n.length | s.time << 3 | (s.flags ? 0x20 : 0), s.vel, ...s.n); if (s.flags) w.push(s.flags); }
    }
    w.push(0, 0);                                            // no automation
    if (w.length > HALF) throw new Error("This pattern is too full.");
    w[0] = w.length & 255; w[1] = w.length >> 8;
    const out = new Uint8Array(HALF).fill(255); out.set(w); return out;
  }

  /* ---------- the FM-1: Felucca's backup commands, one pair of patterns at a time ---------- */
  const u32 = (n) => Array.from({ length: 5 }, (_, i) => (n >>> (i * 7)) & (i === 4 ? 15 : 127));
  const r32 = (a, o) => (a[o] | a[o + 1] << 7 | a[o + 2] << 14 | a[o + 3] << 21 | a[o + 4] << 28) >>> 0;
  function pack7(b) { const a = []; for (let o = 0; o < b.length; o += 7) { const c = b.subarray(o, o + 7); a.push(c.reduce((m, v, i) => m | (v >>> 7) << i, 0), ...Array.from(c, (v) => v & 127)); } return a; }
  function unpack7(a, size) {
    const out = new Uint8Array(size); let i = 0, j = 0;
    while (j < size) { const n = Math.min(7, size - j), m = a[i++]; for (let k = 0; k < n; k++) { if (!(a[i] <= 127)) throw new Error("The FM-1's answer came back damaged. Nothing was changed."); out[j++] = a[i++] | (m >>> k & 1) << 7; } }
    return out;
  }
  function crc(b) { let c = 0xffffffff; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return (~c) >>> 0; }
  const WHY = { 1: "This firmware doesn't take patterns from here. It needs GRAVEDRIFT 3 or later.", 2: "The FM-1 checked the pattern and said no, so it kept the old one.", 3: "The FM-1 is still playing. Press STOP on it, then try again.",
    4: "The FM-1 couldn't save it. The old pattern is still there.", 5: "The FM-1 was busy with something else. Try again." };
  class Device {
    constructor(input, output) {
      this.output = output; this.input = input; this.wait = null;
      input.onmidimessage = (e) => {
        const d = e.data;
        if (d.length < 6 || d[0] !== 0xf0 || d[1] !== 0x7d || d[2] !== 0x46 || d[3] !== 0x4c || d[d.length - 1] !== 0xf7) return;
        if (this.wait && this.wait.cmd === d[4]) { const w = this.wait; this.wait = null; clearTimeout(w.timer); w.ok(Array.from(d.slice(5, -1))); }
      };
    }
    ask(cmd, args = [], ms = 4000) {
      if (this.wait) return Promise.reject(new Error("Still busy with the last thing."));
      return new Promise((ok, no) => {
        const timer = setTimeout(() => { this.wait = null; no(new Error("The FM-1 didn't answer. Check the cable, and close the GRAVEDRIFT editor if it's open in another tab.")); }, ms);
        this.wait = { cmd, timer, ok };
        try { this.output.send([0xf0, 0x7d, 0x46, 0x4c, cmd, ...args, 0xf7]); } catch (e) { clearTimeout(timer); this.wait = null; no(new Error("The FM-1 was unplugged.")); }
      });
    }
    check(rc) { if (rc) throw new Error(WHY[rc] || "The FM-1 said no (" + rc + ")."); }
    async list() {
      const a = await this.ask(65, [1]); this.check(a[1]);
      if (a[0] !== 1 || a[2] !== 32 || a.length !== 3 + 32 * 11) throw new Error(WHY[1]);
      return Array.from({ length: 32 }, (_, i) => { const p = 3 + i * 11, size = r32(a, p + 1); if (a[p] !== 64 + i || (size && size !== PAIR)) throw new Error(WHY[1]); return { size, crc: r32(a, p + 6) }; });
    }
    async read(pair, info) {                                 // after list()
      if (!info.size) return new Uint8Array(PAIR).fill(255);
      const b = new Uint8Array(PAIR);
      for (let o = 0; o < PAIR; o += 256) {
        const a = await this.ask(66, [64 + pair, ...u32(o), 0, 2]); this.check(a[1]);
        if (a[0] !== 64 + pair || r32(a, 2) !== o || (a[7] | a[8] << 7) !== 256) throw new Error("The FM-1's answer came back damaged. Nothing was changed.");
        b.set(unpack7(a.slice(9), 256), o);
      }
      if (crc(b) !== info.crc) throw new Error("The FM-1's answer came back damaged. Nothing was changed.");
      return b;
    }
    async write(pair, b, progress = () => {}) {
      const empty = halfEmpty(b, 0) && halfEmpty(b, 1), size = empty ? 0 : PAIR, sum = empty ? 0 : crc(b);
      const put = async (args) => { const a = await this.ask(67, args); this.check(a[2]); };
      await put([0, 64 + pair, ...u32(size), ...u32(sum)]);
      try {
        for (let o = 0; o < size; o += 256) { await put([1, 64 + pair, ...u32(o), ...pack7(b.subarray(o, o + 256))]); progress((o + 256) / size); }
        await put([2, 64 + pair]);
      } catch (e) { await put([3, 64 + pair]).catch(() => {}); throw e; }
      const now = (await this.list())[pair];                  // read back: it has to be exactly what was sent
      if (now.size !== size || now.crc !== sum) throw new Error("The pattern didn't read back the same. Send it again.");
    }
    /* put: Map(pattern id 0..63 -> 1920 bytes, or null for empty). Neighbours stay as they are. -> what was there before */
    async store(put, progress = () => {}) {
      const info = await this.list(), old = new Map(), pairs = [...new Set([...put.keys()].map((i) => i >> 1))]; let done = 0;
      for (const p of pairs) {
        const b = await this.read(p, info[p]);
        for (const h of [0, 1]) { const id = p * 2 + h; if (put.has(id)) { old.set(id, halfEmpty(b, h) ? null : b.slice(h * HALF, h * HALF + HALF)); b.set(put.get(id) || new Uint8Array(HALF).fill(255), h * HALF); } }
        await this.write(p, b, (x) => progress((done + x) / pairs.length)); done++;
      }
      return old;
    }
    async used(progress = () => {}) {                        // which of the 64 hold something
      const info = await this.list(), out = new Set();
      for (let p = 0; p < 32; p++) { if (info[p].size) { const b = await this.read(p, info[p]); for (const h of [0, 1]) if (!halfEmpty(b, h)) out.add(p * 2 + h); } progress((p + 1) / 32); }
      return out;
    }
    close() { this.input.onmidimessage = null; if (this.wait) clearTimeout(this.wait.timer); this.wait = null; }
  }
  const halfEmpty = (b, h) => b[h * HALF] === 255 && b[h * HALF + 1] === 255;
  const label = (id) => "ABCD"[id >> 4] + String((id & 15) + 1).padStart(2, "0");
  return { NSTEP, toEvents, eventAt, place, remove, stretch, section, hearNotes, fitNotes, toSteps, guessBpm, packPattern, Device, label, clamp };
})();
if (typeof module !== "undefined") module.exports = Scriptorium;
