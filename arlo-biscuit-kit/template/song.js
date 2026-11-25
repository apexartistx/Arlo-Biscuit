// THE SONG: score, narration and every sound effect, synthesized from score.js into out/music.wav
const path = require('path'), fs = require('fs');
const { SR, Bus, reverb, pingpong, SVF, OnePole, Pink } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Voice = require('./engine/audio/voice');
const U = require('./engine/util');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, S, clock } = sc;
const N = Math.ceil(DURATION * SR), bus = () => new Bus(N);
const gtr = bus(), bass = bus(), pad = bus(), box = bus(), pizz = bus(), flute = bus(), keys = bus(), perc = bus(), fx = bus(), amb = bus(), verb = bus(), dly = bus();
const h = (...a) => U.hash(...a), TAU = Math.PI * 2, clamp = (x) => Math.max(0, Math.min(1, x));
const inS = (t, name) => t >= S[name][0] - 1e-6 && t < S[name][1] - 1e-6;
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
const make = (sec, f) => { const n = Math.round(sec * SR), b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = f(i / SR, i); return b; };

// ---------- custom instruments ----------
// a wooden flute: sine stack + breath, vibrato that grows
function fluteNote(midi, dur, seed = 1) { const p = new Pink(seed * 31 + 7), sv = new SVF(), f = hz(midi); let ph = 0; const n = Math.round((dur + 0.18) * SR), b = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, vib = 1 + 0.0042 * Math.sin(TAU * 4.9 * t) * clamp((t - 0.22) / 0.4); const g = t < 0.02 ? -0.02 * (1 - t / 0.02) : 0; ph += (f * vib * (1 + g)) / SR; const a = clamp(t / 0.07) * (t > dur ? clamp(1 - (t - dur) / 0.18) : 1) * (0.86 + 0.14 * Math.sin(TAU * 4.9 * t) * clamp((t - 0.22) / 0.4)); const br = sv.bp(p.next(), Math.min(9000, f * 2), 1.2) * (0.16 + 0.5 * Math.exp(-t * 22)); b[i] = a * (Math.sin(TAU * ph) + 0.2 * Math.sin(TAU * ph * 2) + 0.07 * Math.sin(TAU * ph * 3) + br * 0.5) * 0.5; } return b; }
// a small friendly "wuff": pitched glide through two formants
function bark(pitch = 300, seed = 1, len = 0.17) { const p = new Pink(seed), f1 = new SVF(), f2 = new SVF(); let ph = 0; return make(len + 0.08, (t) => { const k = t / len, f = pitch * (k < 0.25 ? 0.75 + k * 1.6 : 1.15 - (k - 0.25) * 0.6); ph += f / SR; const saw = 2 * (ph % 1) - 1, x = saw * 0.7 + p.next() * 0.5; const a = Math.sin(Math.PI * Math.pow(clamp(k), 0.55)) * clamp((len + 0.05 - t) / 0.05); const op = Math.sin(Math.PI * clamp(k)); return a * (f1.bp(x, 520 + 420 * op, 3) + 0.7 * f2.bp(x, 1250 + 500 * op, 4)) * 0.8; }); }
function chirp(f0, f1, len, wob = 0) { let ph = 0; return make(len, (t) => { const k = t / len; ph += (f0 + (f1 - f0) * k + wob * Math.sin(TAU * 28 * t)) / SR; return Math.sin(TAU * ph) * Math.sin(Math.PI * k) ** 1.5 * 0.5; }); }
function birdsong(seed) { const n = 2 + Math.floor(h(seed, 1) * 4), out = new Float32Array(Math.round(1.6 * SR)); let t = 0; const base = 2400 + h(seed, 2) * 1800; for (let i = 0; i < n; i++) { const len = 0.06 + h(seed, i, 3) * 0.12, c = chirp(base * (0.9 + h(seed, i, 4) * 0.4), base * (0.9 + h(seed, i, 5) * 0.5), len, h(seed, 6) * 200); const o = Math.round(t * SR); for (let j = 0; j < c.length && o + j < out.length; j++) out[o + j] += c[j]; t += len + 0.04 + h(seed, i, 7) * 0.1; } return out; }
function splashSnd(len, seed, hzc = 1400) { const p = new Pink(seed), sv = new SVF(), sv2 = new SVF(); return make(len, (t) => { const x = p.next(); return (sv.bp(x, hzc * (1.3 - 0.7 * t / len), 0.8) * Math.exp(-t * 5 / len) + 0.6 * sv2.lp(x, 400, 0.7) * Math.exp(-t * 12)) * clamp(t / 0.006) * 1.6; }); }
function step(seed, soft = 1) { const p = new Pink(seed), sv = new SVF(); return make(0.09, (t) => sv.bp(p.next(), 420 + h(seed, 1) * 300, 1.1) * Math.exp(-t * 48) * clamp(t / 0.004) * soft); }
function plop(f0 = 500) { let ph = 0; return make(0.16, (t) => { ph += (f0 + 900 * Math.pow(t / 0.16, 1.6)) / SR; return Math.sin(TAU * ph) * Math.exp(-t * 26) * 0.6 * clamp(t / 0.003); }); }
function thunk(f = 120) { let ph = 0; return make(0.22, (t) => { ph += (f * (1 + 0.9 * Math.exp(-t * 40))) / SR; return Math.sin(TAU * ph) * Math.exp(-t * 20) * clamp(t / 0.002) * 0.9; }); }
// shaped noise bed written straight onto a bus
function bed(b, t0, t1, gain, { lo = 200, hi = 2000, seed = 1, fadeIn = 1, fadeOut = 1, mod = null, pan = 0.3 } = {}) { const L = new Pink(seed), R = new Pink(seed + 999), a = new OnePole(), c = new OnePole(), a2 = new OnePole(), c2 = new OnePole(); for (let i = Math.floor(t0 * SR); i < Math.min(N, t1 * SR); i++) { const t = i / SR, g = gain * clamp((t - t0) / fadeIn) * clamp((t1 - t) / fadeOut) * (mod ? mod(t) : 1); b.L[i] += a2.hp(a.lp(L.next(), hi), lo) * g; b.R[i] += c2.hp(c.lp(R.next(), hi), lo) * g; } }

// ---------- harmony: pad, bass, guitar, keys per scene ----------
const padOpt = { dawn: [0.06, 900], bed: [0.03, 900], yard: [0.045, 1000], lane: [0.04, 1000], orchard: [0.032, 1000], hedge: [0.055, 1050], stream: [0.034, 1000], rain: [0.065, 750], hill: [0.075, 1200], sunset: [0.065, 950], night: [0.06, 800] };
const sec = (t) => Object.keys(S).find((k) => inS(t, k)) || 'night';
for (const c of sc.chords) {
  const s = sec(c.t0 + 0.01), [g, cut] = padOpt[s], d = c.t1 - c.t0;
  for (const n of c.notes) { const { L, R } = I.padNote(n, d + 0.25, { cutoff: cut, attack: 0.55, release: 1.5 }); pad.addStereo(L, R, c.t0, g); }
  if (['hill', 'sunset', 'rain'].includes(s) || (s === 'night' && c.t0 >= T(76))) for (const n of c.notes.slice(1)) { const x = I.strings(n + 12, d + 0.2, { attack: 0.6, release: 1.2, bright: 0.35, seed: n }); fx; pad.addStereo(x.L, x.R, c.t0, 0.032); }
  // soft bass
  if (s !== 'dawn' || c.t0 >= T(4)) { const lv = { rain: 0.18, night: 0.2, dawn: 0.2 }[s] ?? 0.32; if (['lane', 'orchard', 'stream'].includes(s)) { bass.addMono(I.bass(c.bass, BEAT * 1.6, { bright: 0.25, sub: 0.7 }), c.t0, lv); bass.addMono(I.bass(c.bass + 7, BEAT * 1.3, { bright: 0.25, sub: 0.6 }), c.t0 + BEAT * 2, lv * 0.8); } else bass.addMono(I.bass(c.bass, d * 0.95, { bright: 0.2, sub: 0.8 }), c.t0, lv * 0.85); }
  // fingerpicked guitar: an 8th pattern, varied by bar
  const gl = { dawn: c.t0 >= T(4) ? 0.12 : 0, bed: 0.12, yard: 0.16, lane: 0.2, orchard: 0.15, hedge: 0.16, stream: 0.17, rain: 0, hill: 0.1, sunset: 0.16, night: c.t0 < T(79) ? 0.08 : 0 }[s];
  if (gl && !(c.t0 >= T(62) && c.t0 < T(64))) { const set = [c.bass + 12, ...c.notes.map((n) => n)], pat = c.bar % 2 ? [0, 2, 3, 1, 4, 2, 3, 2] : [0, 3, 2, 4, 1, 3, 2, 3]; pat.forEach((k, i) => { const tt = c.t0 + (i * BEAT) / 2 + (h(c.bar, i) - 0.5) * 0.012; const x = I.guitar(set[k], 1.3, { bright: 0.42, sustain: 0.9962, seed: c.bar * 9 + i }); const v = gl * (i === 0 ? 1.15 : 0.72 + h(c.bar, i, 2) * 0.25); gtr.addMono(x, tt, v, -0.22 + (k % 3) * 0.12); verb.addMono(x, tt, v * 0.28); }); }
  if (s === 'rain' || s === 'hedge' || s === 'night') { const lv = s === 'rain' ? 0.12 : 0.075; [0, 1, 2, 3].forEach((i) => { const x = I.epiano(c.notes[i], d * 0.8, {}); keys.addMono(x, c.t0 + i * BEAT * 0.5 + (s === 'rain' ? i * 0.1 : 0), lv, 0.2 - i * 0.12); verb.addMono(x, c.t0 + i * BEAT * 0.5, lv * 0.5); }); }
}
// ---------- melodies ----------
for (const n of sc.mel.box) { const x = I.musicBox(n.midi); const v = inS(n.t, 'rain') ? 0.2 : inS(n.t, 'night') ? 0.17 : 0.19; box.addMono(x, n.t, v, 0.12); verb.addMono(x, n.t, v * 0.8); dly.addMono(x, n.t, v * 0.25); }
for (const n of sc.mel.pizz) { const x = I.pizz(n.midi), y = I.marimba(n.midi, { thock: 0.2 }); pizz.addMono(x, n.t, 0.3, -0.15); pizz.addMono(y, n.t, 0.14, 0.15); verb.addMono(x, n.t, 0.12); }
sc.mel.flute.forEach((n, i) => { const x = fluteNote(n.midi, n.dur * 0.94, i + 1); const v = inS(n.t, 'lane') ? 0.17 : 0.15; flute.addMono(x, n.t, v, 0.08); verb.addMono(x, n.t, v * 0.75); dly.addMono(x, n.t, v * 0.14); });
// strings lift for the decision on the hill
['G4', 'B4', 'D5', 'E5'].forEach((q, i) => { const x = I.strings(m(q), 5.2, { attack: 1.0, release: 2, bright: 0.4, seed: i + 70 }); pad.addStereo(x.L, x.R, T(65) + i * 0.16, 0.05); });
// light hand percussion in the walking scenes
clock.eachStep(18, 52, 8, (t, b, s) => { if (inS(t, 'hedge') || (inS(t, 'orchard') && t > T(34)) || t < T(19)) return; perc.addMono(I.shaker(s % 2 ? 0.5 : 1, b * 8 + s), t, s % 4 === 2 ? 0.1 : 0.055, 0.35); if (s === 0 || s === 5) perc.addMono(thunk(86), t, 0.14, -0.1); if (s === 4) perc.addMono(I.rim ? I.rim(0.9, b) : I.woodTick(1), t, 0.06, -0.3); });

// ---------- picture-synced sounds ----------
const put = (x, t, v, pan = 0, vb = 0.2) => { fx.addMono(x, t, v, pan); if (vb) verb.addMono(x, t, v * vb); };
put(I.musicBox(m('G6')), ev.title, 0.16); put(I.musicBox(m('D6')), ev.title + 0.2, 0.12); put(I.musicBox(m('B6')), ev.title + 0.4, 0.1);
ev.licks.forEach((t, i) => { put(plop(620 + i * 60), t, 0.2, -0.2, 0.1); put(splashSnd(0.14, 50 + i, 2600), t, 0.12, -0.2, 0); });
put(bark(340, 4), T(10, 2), 0.2, -0.2); put(bark(360, 5), T(10, 2.5), 0.2, -0.2);
ev.list.forEach((t, i) => { const n = [m('B5'), m('D6'), m('E6'), m('G6')][i]; put(I.musicBox(n), t, 0.26, [-0.3, 0.3, -0.3, 0.3][i], 0.6); put(I.pop(1), t, 0.1, 0, 0); put(I.scribble(0.3, i + 3), t + 0.1, 0.05, 0, 0); });
put(I.paperFwip(0.9, 4), T(15) - 0.1, 0.22);
// footsteps: one per half gait cycle of the walk the picture shows
const steps = (t0, t1, v, dt, pan = 0) => { let i = 0; for (let t = t0; t < t1; t += dt) put(step(Math.round(t * 100), 1), t, 2.2 * v * (0.8 + 0.4 * h(i++, 3)), pan, 0.05); };
steps(T(18) + 0.2, T(26), 0.24, 160 * 0.88 / 181 / 2); steps(T(26) + 0.2, T(26) + 5.1 * 1, 0.2, 0.24 + 0.2); steps(T(43), T(43.4) + 0.4, 0.2, 0.36); steps(T(58) + 0.3, T(61), 0.1, 0.42); steps(T(67) + 0.3, T(72), 0.15, 160 * 0.7 / 62 / 2);
put(bark(300, 7), ev.ducks + 3.3, 0.22, -0.3); put(bark(330, 8), ev.ducks + 3.55, 0.22, -0.3); put(bark(310, 9), ev.ducks + 8.3, 0.22, -0.4); put(bark(345, 10), ev.ducks + 8.55, 0.2, -0.4);
const quack = (s) => { const f1 = new SVF(); let ph = 0; return make(0.16, (t) => { ph += (260 - 300 * t + h(s) * 40) / SR; const x = (ph % 1) < 0.3 ? 1 : -0.4; return f1.bp(x, 1150 - 1800 * t, 5) * Math.sin(Math.PI * clamp(t / 0.16)) * 0.5; }); };
[[2.9, 1], [3.9, 2], [4.2, 3], [7.8, 4], [8.9, 5]].forEach(([d, s]) => put(quack(s), ev.ducks + d, 0.16, -0.2)); [0, 0.12, 0.26, 0.4].forEach((d, i) => put(chirp(3000 + i * 150, 2500, 0.07), ev.ducks + 4.4 + d, 0.07, -0.3));
ev.jumps.forEach((t) => { put(I.noiseSweep(0.3, 500, 1400, { q: 1, pink: true }), t, 0.12); put(step(Math.round(t * 10), 1.4), t + 0.62, 0.4); });
[m('D6'), m('G6')].forEach((n, i) => put(I.musicBox(n), ev.idea + i * 0.12, 0.2, 0.1, 0.5)); put(bark(350, 12), ev.idea + 0.75, 0.22);
put(thunk(78), ev.bump, 0.7, 0.15, 0.3); put(I.noiseSweep(1.4, 3800, 1600, { q: 0.6, pink: true, shape: (x) => Math.exp(-x * 4) }), ev.bump, 0.3, 0.2);
ev.apples.forEach((e) => { put(I.marimba(e.midi, { thock: 0.4 }), e.t, 0.42, -0.2, 0.3); put(thunk(170), e.t, 0.16, -0.2, 0); });
put(I.woodTick(0.7), ev.bonk, 0.5, -0.2); put(I.marimba(m('G5'), { thock: 0.8 }), ev.bonk, 0.3, -0.2); put(I.boing(), ev.bonk + 0.02, 0.1, -0.2);
ev.picks.forEach((t, i) => { put(I.pop(1.2 + i * 0.1), t, 0.2, -0.2, 0.1); put(I.musicBox(m(['E6', 'G6', 'B6', 'G6'][i])), t, 0.1, -0.2, 0.5); });
put(I.noiseSweep(0.5, 2600, 3600, { q: 0.8, pink: true, shape: (x) => Math.sin(Math.PI * x) }), ev.peek - 0.6, 0.16, 0.2);
for (let i = 0; i < 10; i++) put(I.woodTick(1.8 + h(i, 4) * 0.5), ev.munch + i * 0.31, 0.06, 0.15, 0);
ev.hops.forEach((e) => { put(I.pizz(e.midi), e.t, 0.5, (e.i - 2) * 0.15, 0.3); put(plop(380), e.t, 0.16, (e.i - 2) * 0.15, 0.1); });
put(I.noiseSweep(0.7, 400, 1800, { q: 1, pink: true }), ev.leap, 0.18); put(bark(360, 15), ev.leap - 0.2, 0.2);
put(splashSnd(1.3, 60, 1500), ev.splash, 1.0, 0.1, 0.3); put(thunk(64), ev.splash, 0.6, 0.1, 0.1);
ev.plums.forEach((t, i) => { put(plop(450 + i * 80), t, 0.3, 0, 0.2); put(splashSnd(0.4, 70 + i, 1900), t, 0.3, 0, 0.1); put(I.marimba(m(['B4', 'D5', 'G5'][i]), { thock: 0.2 }), t, 0.3, 0, 0.3); });
for (let t = ev.shake, i = 0; t < ev.shakeEnd; t += 0.083, i++) put(splashSnd(0.12, 90 + i, 2800), t, 0.3 * Math.sin(Math.PI * (t - ev.shake) / (ev.shakeEnd - ev.shake) * 0.9 + 0.2), i % 2 ? 0.5 : -0.1, 0.1);
// rain
bed(amb, ev.rainIn - 0.5, ev.rainOut + 2.6, 0.2, { lo: 700, hi: 7000, seed: 5, fadeIn: 2.6, fadeOut: 3 }); bed(amb, ev.rainIn, ev.rainOut + 2, 0.12, { lo: 120, hi: 600, seed: 6, fadeIn: 3, fadeOut: 3 });
for (let i = 0; i < 150; i++) { const t = ev.rainIn + 1 + h(i, 21) * (ev.rainOut - ev.rainIn + 0.5); fx.addMono(plop(700 + h(i, 22) * 1200), t, 0.02 + h(i, 23) * 0.035, h(i, 24) * 1.6 - 0.8); }
['G5', 'B5', 'D6', 'G6', 'B6'].forEach((n, i) => put(I.musicBox(m(n)), ev.rainbow + i * 0.16, 0.12, -0.4 + i * 0.1, 0.8));
// the hill: a held breath, then the chicks
ev.chirp.forEach((t, i) => [0, 1, 2].forEach((k) => put(chirp(3400 + k * 420, 4100 + k * 300, 0.08, 120), t + k * 0.11, 0.1, 0.1 + k * 0.15, 0.4)));
put(I.musicBox(m('E6')), ev.reach, 0.1, 0.2, 0.8);
put(birdsong(77), T(65, 3), 0.1, 0.2, 0.4); put(birdsong(78), T(66, 1), 0.09, 0.2, 0.4);
// the window: wings, three taps, the latch, the gift
for (let i = 0; i < 9; i++) put(I.noiseSweep(0.07, 900, 500, { q: 0.8, pink: true, shape: (x) => Math.sin(Math.PI * x) }), T(74.4) + i * 0.12, 0.14, 0.4, 0);
ev.taps.forEach((t) => { put(I.woodTick(1.5), t, 0.6, 0.35, 0.15); });
put(I.woodTick(0.6), T(75.35), 0.25, 0.2, 0.1); put(birdsong(91), T(75, 3.2), 0.1, 0.3, 0.4);
['G5', 'B5', 'D6', 'G6'].forEach((n, i) => { put(I.musicBox(m(n)), ev.four + i * 0.14, 0.2, -0.3 + i * 0.2, 0.8); });
put(bark(320, 18, 0.14), ev.four + 1.0, 0.14, -0.4);
['G4', 'D5', 'B5', 'G6'].forEach((n, i) => { const x = I.musicBox(m(n)); put(x, ev.end + i * 0.28, 0.16, 0, 0.9); });

// ---------- ambience ----------
const birds = (t0, t1, n, v, sd) => { for (let i = 0; i < n; i++) { const t = t0 + (i + h(sd, i)) * (t1 - t0) / n, x = birdsong(sd * 100 + i), p = h(sd, i, 2) * 1.6 - 0.8; amb.addMono(x, t, v * (0.5 + 0.5 * h(sd, i, 3)), p); verb.addMono(x, t, v * 0.5); } };
birds(0.5, T(7), 10, 0.055, 1); birds(T(7), T(11), 4, 0.02, 2); birds(T(11), T(26), 16, 0.035, 3); birds(T(26), T(52), 24, 0.032, 4); birds(T(57), T(67), 9, 0.032, 5); birds(T(67), T(71), 3, 0.02, 6);
bed(amb, 0, T(52.3), 0.03, { lo: 250, hi: 1400, seed: 11, fadeIn: 3, fadeOut: 3, mod: (t) => 0.6 + 0.4 * Math.sin(t * 0.37) * Math.sin(t * 0.13 + 1) });
bed(amb, T(43) - 0.5, T(52) + 0.5, 0.11, { lo: 500, hi: 4200, seed: 21, fadeIn: 1.5, fadeOut: 1.5, mod: (t) => 0.75 + 0.25 * Math.sin(t * 5.3) * Math.sin(t * 3.1) });
for (let i = 0; i < 70; i++) amb.addMono(plop(350 + h(i, 31) * 500), T(43) + h(i, 32) * 27, 0.03, h(i, 33) * 1.4 - 0.7);
bed(amb, T(58) - 0.5, T(67) + 0.5, 0.09, { lo: 180, hi: 1100, seed: 31, fadeIn: 1.5, fadeOut: 2, mod: (t) => 0.55 + 0.45 * Math.sin(t * 0.8) });
// crickets at dusk and night, fire in the kitchen
const cricket = (t0, t1, v, f, p) => { for (let t = t0; t < t1; t += 0.82 + h(Math.round(t * 10)) * 0.2) for (let k = 0; k < 3; k++) amb.addMono(chirp(f, f, 0.035), t + k * 0.06, v, p); };
cricket(T(67), T(72), 0.035, 4300, -0.5); cricket(T(68), T(72), 0.025, 4700, 0.5); cricket(T(78.5), T(80) - 0.6, 0.04, 4300, -0.5); cricket(T(78.6), T(80) - 0.6, 0.03, 4650, 0.5);
bed(amb, T(72) - 0.5, T(78.5) + 0.6, 0.06, { lo: 80, hi: 700, seed: 41, fadeIn: 1, fadeOut: 1, mod: (t) => 0.7 + 0.3 * Math.sin(t * 7) * Math.sin(t * 2.3) });
for (let i = 0; i < 90; i++) { const t = T(72) + h(i, 41) * 19.5; amb.addMono(I.woodTick(2 + h(i, 42) * 2), t, 0.02 + h(i, 43) * 0.04, -0.5 + h(i, 44) * 0.3); }

// ---------- narration ----------
const out = path.join(__dirname, 'out');
const vo = Voice.speak(sc.vo, { out, length: DURATION, save: true, fps: sc.FPS });
const voice = new Bus(N); voice.L.set(vo.bus.L.subarray(0, N)); voice.R.set(vo.bus.R.subarray(0, N)); MIX.highpass(voice, 75);
const vsend = bus(); vo.bus.L.forEach((v, i) => { if (i < N) { vsend.L[i] = v * 0.06; vsend.R[i] = v * 0.06; } });
for (let i = 0; i < N; i++) { verb.L[i] += vsend.L[i]; verb.R[i] += vsend.R[i]; }
MIX.duck([pad, gtr, bass, box, pizz, flute, keys, perc, amb], voice, { depth: 0.5, attack: 0.12, release: 0.7 }); MIX.duck([fx], voice, { depth: 0.2, attack: 0.05, release: 0.4 });

const stems = { gtr, bass, pad, box, pizz, flute, keys, perc, fx, amb, voice, verb: reverb(verb, { room: 0.84, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.34, 2800) };
const GAIN = { gtr: 2.3, bass: 0.75, pad: 1.9, box: 1.0, pizz: 1.35, flute: 1.55, keys: 1.4, perc: 1.8, fx: 0.95, amb: 2.2, voice: 1.0, verb: 1.0, dly: 1.0 };
if (process.env.GAINS) Object.assign(GAIN, JSON.parse(process.env.GAINS));
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 28); MIX.fadeOut(mix, DURATION - 1.5, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: parseFloat(process.env.LUFS || '-15') });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs.toFixed(1)} LUFS, drive ${M.drive.toFixed(2)}, voice ${vo.engine})`);
