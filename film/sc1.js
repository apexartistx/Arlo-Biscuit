// SCENES 1: dawn village, bedroom, cottage yard, village lane
(function () {
  const U = globalThis.U, G = globalThis.G, P = globalThis.P, C = globalThis.C, S = globalThis.SCORE; const { T, ev, BEAT } = S; const { clamp, lerp, ease, tween, pulse } = U;
  const X = (globalThis.X = {}); // scenes
  const V = P.view, TAU = P.TAU;
  const io = ease.inOutQuad;
  X.tw = (t, a, b, v0, v1, e = io) => tween(t, a, b, v0, v1, e);
  const tw = X.tw;
  // a walking pair: distance -> gait phases
  X.bw = (d, s) => d / (160 * s); X.dw = (d, s) => d / (104 * s);
  X.L = {
    dawn: { light: '#ffd9a0', la: 0.4, shade: '#7a6aa8', sa: 0.36, dir: 1 },
    room: { light: '#ffe3a8', la: 0.42, shade: '#5c3a58', sa: 0.42, dir: -1 },
    day: { light: '#fff1c4', la: 0.34, shade: '#5d6aa0', sa: 0.28, dir: -1 },
    noon: { light: '#fff3c8', la: 0.34, shade: '#4c6a7a', sa: 0.28, dir: -1 },
    gold: { light: '#ffd88a', la: 0.42, shade: '#7a4a5a', sa: 0.32, dir: -1 },
    rain: { light: '#cfe0ea', la: 0.2, shade: '#33456a', sa: 0.42, dir: -1, tint: '#5a7390', ta: 0.2 },
    dusk: { light: '#ffb46a', la: 0.45, shade: '#4a2a5c', sa: 0.6, dir: 1, tint: '#6a3350', ta: 0.22 },
    fire: { light: '#ffc46e', la: 0.48, shade: '#40264a', sa: 0.5, dir: -1 },
  };
  X.boy = (ctx, o, L) => C.put(ctx, 'boy', { blink: P.blink(G.t, 1), t: G.t, ...o }, L);
  X.dog = (ctx, o, L) => C.put(ctx, 'dog', { blink: P.blink(G.t, 2.3), t: G.t, mouth: 0.35, ...o }, L);
  X.nana = (ctx, o, L) => C.put(ctx, 'nana', { blink: P.blink(G.t, 3.1), t: G.t, ...o }, L);

  // ---------- 1. DAWN ----------
  const DAWN_SKY = [[0, '#7fa6d6'], [0.25, '#b9c6e0'], [0.45, '#f6cfae'], [0.58, '#ffe2ad'], [1, '#ffd9a0']];
  X.dawn = (ctx, t, s) => {
    const k = io(clamp(t / T(7))); const cam = { x: lerp(960, 985, k), y: lerp(500, 590, k), z: 1 + 0.16 * k + 0.5 * ease.inCubic(clamp((t - T(5.6)) / T(1.5))) };
    V(ctx, cam, 0.06, (c) => { P.bake(c, 'dawnsky', (x) => { P.sky(x, DAWN_SKY); P.cloud(x, 380, 210, 1.5, '#fff1dc', '#d9b3c4', 4); P.cloud(x, 1500, 150, 1.8, '#fff4e2', '#d3b4cb', 9); P.cloud(x, 1050, 320, 1.1, '#ffeccb', '#eab9a4', 12, 0.7); P.cloud(x, 120, 400, 1, '#ffe9cc', '#e9b7a6', 17, 0.7); }); const sy = lerp(520, 420, k); P.glow(c, 1180, sy, 760, '#ffd48a', 0.75, 'screen'); P.glow(c, 1180, sy, 240, '#fff0c0', 0.9, 'screen'); P.el(c, 1180, sy, 62, 62, '#fff8e0'); });
    for (let i = 0; i < 5; i++) C.farBird(ctx, 300 + i * 54 + t * 26, 330 + (i % 2) * 26 + Math.sin(t + i) * 8 - t * 3, 0.8, t + i, '#5c5470');
    V(ctx, cam, 0.18, (c) => P.bake(c, 'dawnfar', (x) => { P.hill(x, -460, 2380, (q) => 560 + Math.sin(q * 0.0023 + 1) * 60 + Math.sin(q * 0.006) * 14, 1300, '#a9b3cf', '#c9c2c6', 1); P.hill(x, -460, 2380, (q) => 630 + Math.sin(q * 0.0031 + 4) * 44, 1300, '#93a8b4', '#b9c0a8', 2); }));
    P.mist(ctx, 640, 70, '#fff0d8', 0.5, t, 1);
    V(ctx, cam, 0.34, (c) => P.bake(c, 'dawnhills', (x) => {
      const f1 = (q) => 850 - 420 * Math.exp(-Math.pow((q - 60) / 560, 2)), f2 = (q) => 850 - 380 * Math.exp(-Math.pow((q - 1900) / 560, 2));
      P.hill(x, -460, 2380, f1, 1300, '#8fae6c', '#6d9257', 5, { fields: true }); P.hill(x, -460, 2380, f2, 1300, '#86a868', '#668c55', 6, { fields: true });
      P.treeline(x, -400, 640, f1, ['#4d6b4a', '#6d8a52', '#a2b264', '#e2d58c'], 8, 26, 18, 34); P.treeline(x, 1380, 2360, f2, ['#4d6b4a', '#6d8a52', '#a2b264', '#e2d58c'], 9, 24, 18, 34);
    }));
    P.mist(ctx, 770, 80, '#ffeccb', 0.42, t, 2);
    V(ctx, cam, 0.5, (c) => {
      P.bake(c, 'dawnvillage', (x) => {
        P.hill(x, -460, 2380, (q) => 790 + Math.sin(q * 0.004) * 12, 1300, '#9dba6a', '#6f9a54', 11, { fields: true });
        P.road(x, [[930, 806], [960, 806], [1010, 850], [1000, 900], [1120, 990], [1260, 1120], [980, 1120], [960, 990], [900, 900], [950, 850]], '#e0c291', 3, 200);
        P.road(x, [[1500, 800], [1540, 800], [1560, 860], [1700, 920], [2000, 990], [2400, 1040], [2400, 1120], [1900, 1060], [1600, 970], [1480, 880]], '#a9cfe0', 4, 160);
        const H = [[640, 806, 0.4, 1], [760, 800, 0.36, 2], [868, 806, 0.42, 3], [1060, 800, 0.38, 4], [1160, 808, 0.44, 5], [1290, 802, 0.36, 6], [1390, 812, 0.42, 7], [560, 842, 0.5, 8], [720, 866, 0.52, 9], [1240, 866, 0.54, 10], [1420, 880, 0.5, 11], [860, 896, 0.58, 12], [1120, 910, 0.6, 13]];
        // bell tower
        P.poly(x, [[975, 800], [978, 660], [1022, 660], [1025, 800]], '#e7d4b4', '#4a3328', 3); P.poly(x, [[966, 664], [1000, 590], [1034, 664]], '#a65a44', '#4a3328', 3); P.el(x, 1000, 694, 12, 12, '#5b4a44', '#4a3328', 2);
        const th = ['#b98a4b', '#a8754a', '#c29a58', '#9c6a4a'], pl = ['#f1dfc0', '#efd3b4', '#f5e8d0', '#e6d6c0'];
        H.forEach(([a, b, sc, n]) => { P.cottage(x, a, b, sc, { seed: n, thatch: th[n % 4], plaster: pl[n % 4], flip: n % 2, door: ['#5d8a86', '#b0574a', '#6c7fa8', '#8a9a52'][n % 4], lit: n % 3 === 0 ? 0.8 : 0, ivy: n % 2 === 0 }); P.bush(x, a + 130 * sc, b + 4, sc * 0.7, P.GREEN, n * 5, { leaf: 9, n: 3 }); });
        [[470, 850, 0.5], [1520, 860, 0.55], [1010, 860, 0.36], [610, 900, 0.6], [1340, 920, 0.6]].forEach(([a, b, sc], i) => P.tree(x, a, b, sc, i % 2 ? P.OLIVE : P.GREEN, 40 + i, { leaf: 13 }));
      });
      [[814, 655, 1], [1212, 664, 2], [948, 685, 3], [805, 672, 5]].forEach(([a, b, n]) => P.smoke(c, a, b, t, n, 0.5, '#fff6ea', 0.6));
    });
    P.mist(ctx, 900, 90, '#ffe6bf', 0.34, t, 3);
    V(ctx, cam, 0.85, (c) => P.bake(c, 'dawnmead', (x) => { P.meadow(x, -460, 2380, (q) => 985 + Math.sin(q * 0.0032 + 2) * 30, 1320, ['#4f7a45', '#7a9c50', '#b9b95e'], 21, { n: 3000, flowers: ['#f7d0c4', '#fff3da', '#d8a6d0', '#f2a65e'], h: 24 }); P.fence(x, -460, 620, 1060, 74, '#c9ae86', 3); P.tree(x, 60, 1050, 1.5, ['#3c5a42', '#5f7f48', '#9aa655', '#e6cf7c'], 71, { leaf: 9, clumps: 10 }); }));
    P.rays(ctx, 1180, lerp(520, 420, k), t, { n: 9, len: 1500, al: 0.07, a0: 0.1, a1: 3.0, color: '#ffe0a0' });
    V(ctx, cam, 1.25, (c) => { c.save(); c.translate(Math.sin(t * 0.7) * 6, Math.sin(t * 0.9) * 4); P.bake(c, 'dawnfg', (x) => { const r = P.rng(31); P.branch(x, 2100, -60, 1380, 120, 46, 8, '#5a4038', r, 0.14); P.branch(x, 1800, 30, 1560, 230, 18, 5, '#5a4038', r); for (let i = 0; i < 13; i++) P.clump(x, 1420 + i * 52 + r() * 40, 70 + r() * 110 - i * 4, 56 + r() * 36, 44 + r() * 26, ['#33503c', '#50713f', '#8c9c4c', '#e2c76c'], r, { leaf: 13 }); }, { blur: 3 }); c.restore(); });
    P.fringe(ctx, t, 1110, 110, ['#4b6f3e', '#6a8d46', '#8ea551', '#3d5d3a'], 5, { h: 120, flowers: ['#f9dccf', '#fff3da', '#e3a7c8', '#f4b25f'] });
    P.motes(ctx, t, 34, '#ffe9b0', 0.55, 4);
    P.grade(ctx, [[0, '#ffd7a8'], [1, '#8a6aa0']], 'soft-light', 0.28);
    // title
    const a = clamp((t - ev.title) / 0.9) * clamp((ev.titleOut - t) / 0.9); if (a > 0) {
      ctx.save(); ctx.globalAlpha = a; const yy = 300 - (1 - ease.outCubic(clamp((t - ev.title) / 1.4))) * -26; P.glow(ctx, 960, yy - 20, 620, '#3a2a50', 0.34 * a, 'multiply');
      const ch = 'Arlo & Biscuit'; ctx.font = '700 190px Caveat'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; let w = ctx.measureText(ch).width, px = 960 - w / 2; for (let i = 0; i < ch.length; i++) { const q = clamp((t - ev.title - i * 0.07) / 0.6), wch = ctx.measureText(ch[i]).width; ctx.globalAlpha = a * q; const oy = (1 - ease.outBack(q)) * 34; ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(84,48,44,0.85)'; ctx.strokeText(ch[i], px, yy + oy); ctx.fillStyle = '#fff6e0'; ctx.fillText(ch[i], px, yy + oy); px += wch; }
      ctx.globalAlpha = a * clamp((t - ev.title - 1.3) / 0.8); ctx.font = '400 60px "Patrick Hand"'; ctx.textAlign = 'center'; ctx.lineWidth = 9; ctx.strokeText('and a basket for Nana', 960, yy + 88); ctx.fillStyle = '#ffe9b8'; ctx.fillText('and a basket for Nana', 960, yy + 88); ctx.restore();
    }
  };

  // ---------- 2. BEDROOM ----------
  const room = (x) => {
    x.fillStyle = P.grad(x, 0, -200, 0, 1080, [[0, '#8a5a3c'], [0.6, '#b98055'], [1, '#a06c48']]); x.fillRect(-460, -220, 2840, 1520); const r = P.rng(3);
    for (let i = -6; i < 30; i++) { const a = i * 96; x.fillStyle = P.a(r() < 0.5 ? '#d59c68' : '#8a5838', 0.22); x.fillRect(a, -220, 94, 1100); x.fillStyle = 'rgba(60,30,20,0.5)'; x.fillRect(a + 93, -220, 4, 1100); for (let k = 0; k < 8; k++) { x.strokeStyle = 'rgba(70,36,22,0.2)'; x.lineWidth = 2; const q = a + 10 + r() * 74, y = r() * 900 - 100; x.beginPath(); x.moveTo(q, y); x.quadraticCurveTo(q + 8, y + 60, q - 2, y + 130); x.stroke(); } }
    // slanted roof beams
    P.poly(x, [[-460, -220], [620, -220], [-460, 520]], '#6f4630', '#4a2d20', 5); P.poly(x, [[2380, -220], [1500, -220], [2380, 470]], '#6f4630', '#4a2d20', 5);
    x.strokeStyle = '#56331f'; x.lineWidth = 34; x.beginPath(); x.moveTo(680, -260); x.lineTo(-480, 560); x.moveTo(1440, -260); x.lineTo(2400, 520); x.stroke();
    // round window
    const wx = 520, wy = 360; x.save(); x.beginPath(); x.arc(wx, wy, 168, 0, TAU); x.clip(); x.fillStyle = P.grad(x, 0, 190, 0, 530, [[0, '#a9cdea'], [0.6, '#ffe7bd'], [1, '#ffdba0']]); x.fillRect(300, 150, 440, 440); P.cloud(x, 560, 290, 0.6, '#ffffff', '#ffe2c8', 3); P.hill(x, 300, 760, (q) => 470 + Math.sin(q * 0.012) * 18, 600, '#9cbb70', '#7fa35c', 4, { tex: 60 }); P.clump(x, 400, 470, 60, 50, P.GREEN, P.rng(8), { leaf: 8 }); P.clump(x, 660, 490, 70, 50, P.OLIVE, P.rng(9), { leaf: 8 }); x.restore();
    x.lineWidth = 30; x.strokeStyle = '#5a3524'; x.beginPath(); x.arc(wx, wy, 174, 0, TAU); x.stroke(); x.lineWidth = 18; x.strokeStyle = '#c08a58'; x.stroke(); x.lineWidth = 12; x.beginPath(); x.moveTo(wx - 166, wy); x.lineTo(wx + 166, wy); x.moveTo(wx, wy - 166); x.lineTo(wx, wy + 166); x.stroke();
    P.poly(x, [[300, 548], [740, 548], [752, 574], [288, 574]], '#c08a58', '#4a2d20', 4); // sill
    P.poly(x, [[360, 548], [366, 496], [424, 496], [430, 548]], '#c9603b', '#4a2d20', 4); P.blades(x, 366, 424, 500, 60, ['#4c8046', '#6fa352', '#86ad52'], r, 26, 6); [[380, 440], [402, 426], [420, 448]].forEach(([a, b], i) => P.flower(x, a, b, 14, ['#f4a7b4', '#fff1dc', '#e4635a'][i]));
    // shelf with books + wooden duck
    P.poly(x, [[900, 300], [1270, 300], [1270, 322], [900, 322]], '#7b4d32', '#4a2d20', 4); [['#5d8a86', 92], ['#b0574a', 78], ['#e2b04a', 100], ['#6c7fa8', 84], ['#8a9a52', 96]].forEach(([c, h], i) => { P.poly(x, [[920 + i * 30, 300], [920 + i * 30, 300 - h], [946 + i * 30, 300 - h], [946 + i * 30, 300]], c, '#4a2d20', 3); x.fillStyle = 'rgba(255,240,210,0.6)'; x.fillRect(924 + i * 30, 300 - h + 14, 18, 5); }); P.el(x, 1130, 270, 34, 24, '#d9a24f', '#4a2d20', 3); P.el(x, 1158, 240, 16, 16, '#d9a24f', '#4a2d20', 3); P.poly(x, [[1172, 236], [1192, 242], [1172, 248]], '#b5473a', '#4a2d20', 2); P.el(x, 1220, 284, 18, 16, '#c9603b', '#4a2d20', 3);
    // floor + rug
    x.fillStyle = P.grad(x, 0, 860, 0, 1300, [[0, '#7c4d34'], [1, '#5c3626']]); x.fillRect(-460, 860, 2840, 460); for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(40,20,14,0.35)'; x.fillRect(-460, 874 + i * i * 7 + i * 16, 2840, 4); } x.fillStyle = '#5a3524'; x.fillRect(-460, 846, 2840, 22);
    P.el(x, 700, 985, 470, 86, '#b5554a', '#4a2d20', 4); P.el(x, 700, 985, 400, 70, '#e9c88c', null); P.el(x, 700, 985, 330, 56, '#5d8a86', null); P.el(x, 700, 985, 240, 40, '#e9c88c', null); P.el(x, 700, 985, 150, 25, '#b5554a', null);
    // peg with boy's clothes
    P.el(x, 1500, 250, 10, 10, '#5a3524'); P.blob(x, [[1470, 262], [1500, 250], [1532, 262], [1546, 400], [1500, 410], [1456, 400]], '#c9603b', '#4a2d20', 4); x.save(); x.translate(1500, 232); x.scale(0.8, 0.8); P.blob(x, [[-56, 2], [-54, -34], [-34, -62], [2, -70], [38, -62], [56, -32], [58, 2]], '#ebc878', '#4a2d20', 4); P.blob(x, [[-104, 6], [0, -6], [106, 0], [98, 18], [0, 24], [-98, 20]], '#e3bb66', '#4a2d20', 4); x.restore();
  };
  const quilt = (x, t, br) => {
    const pts = [[1010, 760], [1030, 700], [1120, 706 - br], [1260, 690 - br * 2], [1420, 668 - br * 2], [1560, 672], [1700, 690], [1716, 800], [1706, 900], [1400, 912], [1100, 908], [1004, 890]];
    x.save(); P.blob(x, pts, '#5d8a86', '#4a2d20', 5, 0.8); x.clip(); const cols = ['#d98a5a', '#e9c88c', '#5d8a86', '#b5554a', '#8fa56a', '#f1e2c2', '#7c6a9c'];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const a = 990 + i * 84 + j * 6, b = 664 + j * 66 + Math.sin(i * 0.9) * 10 - br; x.fillStyle = cols[(i * 3 + j * 2) % 7]; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 84, b - 4); x.lineTo(a + 90, b + 62); x.lineTo(a + 6, b + 66); x.fill(); x.strokeStyle = 'rgba(255,246,225,0.6)'; x.lineWidth = 2; x.setLineDash([7, 6]); x.stroke(); x.setLineDash([]); if ((i + j) % 2) P.flower(x, a + 44, b + 32, 11, 'rgba(255,246,225,0.55)'); }
    x.fillStyle = P.grad(x, 1000, 0, 1720, 0, [[0, 'rgba(255,225,160,0.3)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(50,20,50,0.4)']]); x.fillRect(980, 640, 760, 300); x.restore();
  };
  X.bed = (ctx, t, s) => {
    const cam = { x: lerp(930, 1010, io(s.u)), y: lerp(560, 610, io(s.u)), z: 1.08 + 0.26 * io(s.u) }; const awake = clamp((t - ev.wake) / 0.5);
    V(ctx, cam, 0.8, (c) => P.bake(c, 'room', room));
    V(ctx, cam, 1, (c) => {
      const br = Math.sin(t * 1.5) * 3;
      c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = P.grad(c, 520, 360, 1300, 900, [[0, 'rgba(255,220,150,0.42)'], [1, 'rgba(255,220,150,0)']]); c.beginPath(); c.moveTo(420, 230); c.lineTo(660, 260); c.lineTo(1520, 800); c.lineTo(1120, 1000); c.fill(); c.restore();
      // bed frame
      P.poly(c, [[1690, 900], [1690, 520], [1760, 500], [1790, 520], [1790, 960], [1690, 960]], '#8a5638', '#4a2d20', 5); P.el(c, 1740, 500, 34, 30, '#a96c46', '#4a2d20', 5);
      P.poly(c, [[1000, 800], [1720, 800], [1720, 930], [1000, 930]], '#8a5638', '#4a2d20', 5); P.poly(c, [[972, 780], [1012, 770], [1012, 966], [972, 966]], '#a96c46', '#4a2d20', 5);
      P.blob(c, [[1010, 800], [1020, 742], [1700, 720], [1716, 800]], '#f1e2c8', '#4a2d20', 4);
      P.blob(c, [[1130, 752], [1146, 640], [1290, 604], [1420, 640], [1440, 740], [1290, 772]], '#fbf3e2', '#4a2d20', 4.5); P.curve(c, [[1180, 660], [1230, 700], [1200, 740]], 'rgba(150,120,110,0.5)', 3);
      // Arlo's head on the pillow, facing left
      const lk = ev.licks.reduce((a, q) => a + pulse(t, q, 5), 0); const hr = lerp(0.5, 0.12, awake) + lk * 0.05;
      P.lit(c, [1080, 490, 420, 340], (z) => { z.translate(1250, 654 - awake * 26); z.scale(-1.18, 1.18); z.rotate(-hr); C.boyHead(z, { hat: false, eyes: awake > 0.2 ? (t > T(10) && t < T(10.6) ? 'happy' : 'open') : 'closed', mouth: awake > 0.3 ? 'grin' : lk > 0.2 ? 'flat' : 'smile', blink: P.blink(t, 1), look: [0.5, 0.2], brow: awake * 0.6 }); }, X.L.room);
      P.lit(c, [960, 620, 800, 320], (z) => quilt(z, t, br), X.L.room);
      if (awake > 0.4) { const k = ease.outBack(clamp((t - ev.wake - 0.5) / 0.6)); P.lit(c, [920, 520, 420, 330], (z) => { const wob = Math.sin(t * 7) * 8; const hx = lerp(1180, 1004, k), hy = lerp(760, 628, k) + wob; C.limb(z, [[1190, 760], [1120, 740], [hx + 10, hy + 14]], 34, '#e9eef2'); P.el(z, hx, hy, 19, 18, '#f6cba3', '#4b2f28', 4); }, X.L.room); }
      // Biscuit leans in and licks
      const come = ease.outCubic(clamp((t - T(7)) / 1.6)); const bx = t < T(7) + 1.6 ? lerp(560, 890, come) : 968;
      X.dog(c, { x: bx, y: 968, s: 1.5, pose: t < T(7) + 1.6 ? 'stand' : 'sit', walk: t < T(7) + 1.6 ? X.dw(bx, 1.5) : null, hx: lk * 16, hy: -16 - lk * 12, headRot: -0.06 - lk * 0.2, eyes: t > ev.wake ? 'happy' : 'open', mouth: 0.4 + lk * 0.4, tongue: lk * 1.4, look: [0.6, -0.3], ear: lk * 0.3 + (t > ev.wake ? 0.2 : 0), wag: t > ev.wake ? 1.5 : 0.9 }, X.L.room);
      ev.licks.forEach((q) => { const a = (t - q) / 0.7; if (a > 0 && a < 1) for (let i = 0; i < 5; i++) P.el(c, 1120 + Math.cos(i * 1.3) * 60 * a, 640 - Math.sin(i * 1.1) * 50 * a + a * a * 60, 5 * (1 - a), 6 * (1 - a), 'rgba(220,240,255,0.8)'); });
    });
    P.motes(ctx, t, 26, '#ffe6b0', 0.5, 9, 0.6); P.grade(ctx, [[0, '#ffcf8a'], [1, '#6a3a60']], 'soft-light', 0.3);
  };

  // ---------- 3. YARD ----------
  X.yardBg = (c, cam, t) => {
    V(c, cam, 0.1, (q) => { P.bake(q, 'daysky', (x) => { P.sky(x, [[0, '#6fb0dd'], [0.5, '#b7dcec'], [0.75, '#f3efd6'], [1, '#f7e6c0']]); }); [[300, 200, 1.5, 4], [1180, 130, 1.9, 8], [1750, 300, 1.2, 13]].forEach(([a, b, sc, n], i) => P.put(q, P.layer('cl' + n, -300, -160, 600, 320, (x) => P.cloud(x, 0, 0, 1, '#ffffff', '#c9d6e6', n)), a + t * (4 + i), b)); });
    V(c, cam, 0.25, (q) => P.bake(q, 'yardfar', (x) => { P.hill(x, -460, 2380, (z) => 560 + Math.sin(z * 0.003) * 50, 1300, '#a9c3a0', '#9dbb80', 1); const f = (z) => 640 + Math.sin(z * 0.0025 + 2) * 46; P.hill(x, -460, 2380, f, 1300, '#8db574', '#7aa55e', 2, { fields: true }); P.treeline(x, -460, 2380, f, ['#567c50', '#6f9658', '#9fbb68', '#d6dc8c'], 4, 46, 16, 34); }));
  };
  X.yard = (ctx, t, s) => {
    const k = io(s.u); const cam = s.n === 0 ? { x: lerp(900, 960, k), y: 560, z: 1.02 + 0.06 * k } : { x: lerp(1060, 1085, k), y: lerp(660, 650, k), z: 1.6 + 0.1 * k };
    X.yardBg(ctx, cam, t);
    V(ctx, cam, 0.85, (c) => { P.bake(c, 'yardmid', (x) => { P.meadow(x, -460, 2380, (z) => 748 + Math.sin(z * 0.004) * 8, 1320, ['#4c8046', '#74a450', '#a8c766'], 2, { n: 3600, flowers: ['#fff1dc', '#f4a7b4', '#e4635a', '#b88ad0'], h: 22 }); P.tree(x, 1640, 800, 1.7, P.GREEN, 12, { leaf: 8 }); P.tree(x, 2180, 830, 1.5, P.OLIVE, 15); P.bush(x, 20, 800, 1.6, P.GREEN, 18); P.cottage(x, 560, 782, 2.35, { seed: 8, doorX: 6, thatch: '#b98a4b', plaster: '#f5e6c8', door: '#4f8a86', wins: [[-120, -108], [120, -108]] }); P.road(x, [[440, 792], [730, 792], [900, 850], [1300, 900], [2400, 960], [2400, 1090], [1300, 1010], [700, 900], [420, 840]], '#e3c898', 6, 260); P.bush(x, 940, 800, 1.0, ['#3a6a42', '#5a9048', '#93bb58', '#e8a0b0'], 19); P.bush(x, 1130, 806, 0.8, P.GREEN, 20); const r = P.rng(4); for (let i = 0; i < 46; i++) P.flower(x, 820 + r() * 420, 800 - r() * 46, 8 + r() * 6, ['#f4a7b4', '#fff1dc', '#e4635a', '#b88ad0', '#f2b84b'][i % 5]); P.fence(x, 1240, 2380, 840, 96, '#f0e4cc', 7); }); P.smoke(c, 760, -120, t, 4, 0.4); });
    V(ctx, cam, 1, (c) => {
      const give = s.n === 0 ? 0 : io(clamp((t - T(13.6)) / 1.6));
      const nx = 960, bx = 1230;
      const nh = s.n === 0 ? [44, -160 + Math.sin(t * 2) * 4] : [lerp(70, 118, give), lerp(-170, -150, give)];
      const talk = s.n === 0 ? 0.25 + 0.3 * Math.abs(Math.sin(t * 6)) * (t > T(11.4) && t < T(13) ? 1 : 0) : 0;
      const taken = t > T(14.1) && s.n > 0;
      X.nana(c, { x: nx, y: 900, s: 0.92, handN: nh, handF: [lerp(70, 112, give), -172], talk, look: [0.5, 0.2], eyes: taken ? 'happy' : 'open', hold: (z) => { if (!taken) { z.save(); z.translate(nh[0] + 18, nh[1] + 64); P.basket(z, 0, 0, 92, 78, {}, { handle: true }); z.restore(); } } }, X.L.day);
      const arrive = s.n === 0 ? ease.outCubic(clamp((t - T(11)) / 2.6)) : 1; const x = lerp(1900, bx, arrive); const d = 1900 - x;
      X.boy(c, { x, y: 912, s: 0.92, f: -1, walk: arrive < 0.97 ? X.bw(d, 0.92) : null, look: [0.4, -0.5], headRot: -0.06, mouth: taken ? 'grin' : 'smile', eyes: taken && t > T(14.5) ? 'happy' : 'open', basket: taken ? { a: 0 } : null, handN: s.n > 0 && !taken ? [lerp(20, 74, give), lerp(-140, -190, give)] : null, handF: s.n > 0 && !taken ? [lerp(30, 80, give), lerp(-140, -180, give)] : null }, X.L.day);
      const dx = lerp(2160, 1480, arrive); X.dog(c, { x: dx, y: 930, s: 0.88, f: -1, walk: arrive < 0.97 ? X.dw(1900 - dx, 0.88) : null, pose: arrive < 0.97 ? 'stand' : 'sit', headRot: -0.1 + Math.sin(t * 1.3) * 0.06, ear: 0.2 }, X.L.day);
      [[1120, 640, '#f2b84b', 1], [860, 700, '#f4a7b4', 2]].forEach(([a, b, col, n]) => C.butterfly(c, a + Math.sin(t * 0.8 + n) * 120, b + Math.sin(t * 1.3 + n * 2) * 50, 0.6, t, col, n));
    });
    P.fringe(ctx, t, 1120, 90, ['#3f7040', '#5a8f46', '#86ad52'], 6, { h: 130, flowers: ['#fff1dc', '#f4a7b4', '#e4635a'] });
    P.rays(ctx, -80, -120, t, { al: 0.09, a0: 0.4, a1: 1.1 }); P.motes(ctx, t, 20, '#fff2c4', 0.4, 3); P.grade(ctx, [[0, '#fff0c0'], [1, '#7a8ab0']], 'soft-light', 0.22);
  };
  X.list = (ctx, t, s) => {
    const cam = { x: 1000, y: 700, z: 1.7 }; ctx.save(); P.put(ctx, P.layer('listbg', -80, -80, 2080, 1240, (x) => { x.fillStyle = P.grad(x, 0, 0, 0, 1080, [[0, '#b7dcec'], [0.45, '#e9e6c0'], [0.55, '#a8c766'], [1, '#4c8046']]); x.fillRect(-80, -80, 2080, 1240); const r = P.rng(2); for (let i = 0; i < 70; i++) { const a = r() * 1920, b = 380 + r() * 700, q = 30 + r() * 70; x.fillStyle = P.rad(x, a, b, 0, q, [[0, P.a(['#f4a7b4', '#fff1dc', '#86ad52', '#cfd877', '#e4635a'][i % 5], 0.55)], [1, P.a('#86ad52', 0)]]); x.fillRect(a - q, b - q, q * 2, q * 2); } }, { blur: 14 })); ctx.restore();
    const z = 1 + 0.06 * io(s.u); ctx.save(); ctx.translate(960, 560); ctx.scale(z, z); ctx.rotate(-0.025 + Math.sin(t * 0.9) * 0.006);
    P.lit(ctx, [-560, -500, 1120, 1100], (c) => {
      c.save(); c.shadowColor = 'rgba(40,25,40,0.45)'; c.shadowBlur = 50; c.shadowOffsetY = 22; P.poly(c, [[-470, -380], [-150, -390], [200, -382], [468, -392], [474, 0], [466, 372], [100, 384], [-200, 376], [-474, 386], [-466, 60]], '#fbf0d6'); c.restore();
      c.strokeStyle = 'rgba(160,120,80,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -386); c.lineTo(2, 380); c.moveTo(-470, 4); c.lineTo(472, -2); c.stroke();
      c.font = '700 84px Caveat'; c.textAlign = 'center'; c.fillStyle = '#7a4a34'; c.fillText("Nana's autumn pie", 0, -282); c.strokeStyle = '#c9603b'; c.lineWidth = 5; c.beginPath(); c.moveTo(-250, -256); c.quadraticCurveTo(0, -240, 250, -260); c.stroke();
      const it = [['apples', -240, -130], ['blackberries', 220, -130], ['plums', -240, 200], ['one golden pear', 220, 200]];
      it.forEach(([name, a, b], i) => { const q = clamp((t - ev.list[i]) / 0.45); if (q <= 0) return; const e = ease.outBack(q, 2.2); c.save(); c.translate(a, b - 10); c.scale(e, e); c.rotate(Math.sin(t * 1.6 + i) * 0.04); if (i === 0) { P.apple(c, 34, 4, 66, 0.15, '#c93a2b'); P.apple(c, -40, 14, 72, -0.1); } if (i === 1) { P.berry(c, 44, 18, 54); P.berry(c, -50, 12, 58); P.berry(c, -4, -40, 46); } if (i === 2) { P.plum(c, 46, 8, 64, 0.2); P.plum(c, -40, 0, 70, -0.15); } if (i === 3) P.pear(c, 0, -6, 76, 0.06, 0.5 * (0.7 + 0.3 * Math.sin(t * 3))); c.restore(); c.globalAlpha = q; c.font = '400 52px "Patrick Hand"'; c.fillStyle = '#5a3a2c'; c.fillText(name, a, b + 128); c.globalAlpha = 1; });
    }, { light: '#fff3cf', la: 0.25, shade: '#8a6a90', sa: 0.22, dir: -1 });
    [[-470, 150, 1], [474, 130, -1]].forEach(([a, b, f]) => { ctx.save(); ctx.translate(a, b); ctx.scale(f, 1); C.limb(ctx, [[-340, 260], [-150, 130], [-30, 24]], 86, '#f7ead0', '#4b2f28', 9); P.blob(ctx, [[-50, 40], [-30, -34], [30, -44], [64, -20], [60, 16], [20, 40]], '#f6cba3', '#4b2f28', 6); P.curve(ctx, [[20, -20], [60, -18]], '#d99a76', 4); ctx.restore(); });
    ctx.restore(); P.motes(ctx, t, 18, '#fff2c4', 0.4, 5);
  };

  // ---------- 4. LANE ----------
  const V0 = 181;
  X.laneX = (t) => 500 + V0 * (t - T(18));
  const chunk = (i) => (x) => {
    const r = P.rng(900 + i * 13);
    const x0 = 0, x1 = 1400;
    x.save(); x.beginPath(); x.rect(-1, 500, 1402, 400); x.clip(); P.meadow(x, -260, 1660, 660, 800, ['#6b9a50', '#86b058', '#b3cc70'], 50, { n: 900, h: 18 }); x.restore();
    P.wallStone(x, -10, 1390, 716, 60, 60 + i);
    const th = ['#b98a4b', '#a8754a', '#c29a58', '#9c6a4a'], pl = ['#f1dfc0', '#efd3b4', '#f5e8d0', '#e6d6c0'], dr = ['#5d8a86', '#b0574a', '#6c7fa8', '#8a9a52'];
    const shop = i === 1;
    P.tree(x, 130, 720, 1.25, i % 2 ? P.OLIVE : P.GREEN, 300 + i, { leaf: 9 });
    P.cottage(x, 560, 736, 1.75, { seed: 20 + i, thatch: th[i % 4], plaster: pl[(i + 1) % 4], door: dr[i % 4], flip: i % 2 === 1 && !shop, wins: shop ? [[-128, -104]] : [[-120, -106], [118, -106]], doorX: shop ? -30 : 0, sign: shop ? (c) => { c.fillStyle = '#5a3a2a'; c.fillRect(38, -156, 164, 116); c.fillStyle = P.grad(c, 0, -156, 0, -40, [[0, '#f6c777'], [1, '#b9783f']]); c.fillRect(46, -148, 148, 108); for (let q = 0; q < 8; q++) { c.fillStyle = q % 2 ? '#f7ead0' : '#b5554a'; c.beginPath(); c.moveTo(30 + q * 23, -176); c.lineTo(53 + q * 23, -176); c.lineTo(55 + q * 23.6, -142); c.quadraticCurveTo(42 + q * 23.6, -126, 29 + q * 23.6, -142); c.fill(); } c.fillStyle = '#8a5d3f'; c.fillRect(28, -44, 184, 16); for (let q = 0; q < 7; q++) P.el(c, 50 + q * 24, -54, 13, 9, ['#d99a52', '#c9823f', '#e8b878'][q % 3], '#6b3f1c', 2, 0.2); } : null });
    if (i % 2 === 0) P.cottage(x, 1120, 712, 1.35, { seed: 40 + i, thatch: th[(i + 2) % 4], plaster: pl[i % 4], door: dr[(i + 1) % 4], flip: true }); else { P.tree(x, 1060, 716, 1.15, P.GREEN, 330 + i, { leaf: 9 }); P.bush(x, 1240, 722, 1.2, P.OLIVE, 350 + i); }
    P.bush(x, 330, 742, 0.8, P.GREEN, 400 + i); P.bush(x, 860, 744, 0.75, ['#3a6a42', '#5a9048', '#93bb58', '#f0b0bc'], 410 + i);
    for (let q = 0; q < 34; q++) P.flower(x, 300 + r() * 700, 744 - r() * 30, 6 + r() * 5, ['#f4a7b4', '#fff1dc', '#e4635a', '#b88ad0', '#f2b84b'][q % 5]);
    if (i % 2) { x.strokeStyle = '#6b4a38'; x.lineWidth = 9; x.beginPath(); x.moveTo(960, 750); x.lineTo(960, 520); x.moveTo(1330, 750); x.lineTo(1330, 520); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(960, 530); x.quadraticCurveTo(1140, 566, 1330, 530); x.stroke(); [['#f7ead0', 1000], ['#b5554a', 1070], ['#5d8a86', 1150], ['#e2b04a', 1230]].forEach(([col, a]) => P.blob(x, [[a, 546], [a + 54, 552], [a + 58, 634], [a + 24, 640], [a - 4, 630]], col, '#4a3328', 3, 0.5)); }
    // lane
    x.fillStyle = P.grad(x, 0, 750, 0, 960, [[0, '#d9bd8c'], [0.5, '#e8cfa0'], [1, '#d2b280']]); x.fillRect(x0 - 2, 752, 1406, 210); for (let q = 0; q < 260; q++) { x.fillStyle = P.a(r() < 0.5 ? '#fbeac4' : '#a9845a', 0.3); P.dab(x, r() * 1400, 758 + r() * 200, 6 + r() * 26, 0, 0.24); } for (let q = 0; q < 20; q++) P.el(x, r() * 1400, 770 + r() * 180, 8 + r() * 10, 4 + r() * 4, P.mix('#b9a48e', '#e6d8c0', r()), 'rgba(90,70,60,0.4)', 1.5);
    P.blades(x, -20, 1420, () => 758 + r() * 6, 24, ['#5a8f46', '#86ad52', '#4c8046'], r, 280, 5);
    x.fillStyle = '#5a8a48'; x.fillRect(-2, 956, 1406, 260); x.save(); x.beginPath(); x.rect(-1, 800, 1402, 500); x.clip(); P.meadow(x, -120, 1520, (q) => 952 + Math.sin(q * TAU / 700) * 6, 1200, ['#3f7040', '#5f9148', '#93b558'], 70 + i, { n: 1300, h: 34, flowers: ['#fff1dc', '#f4a7b4', '#f2b84b'] }); x.restore();
  };
  X.lane = (ctx, t, s) => {
    const bx = X.laneX(t); const near = s.n === 1; const cam = { x: bx + (near ? 90 : lerp(330, 240, s.u)), y: near ? 690 : 560, z: near ? 1.5 : 1.04 };
    const sky = { x: 960 + (cam.x - 960) * 0.2, y: cam.y, z: cam.z };
    X.yardBg(ctx, { x: 960 + (cam.x - 960) * 0.02, y: cam.y, z: cam.z }, t);
    V(ctx, { x: cam.x, y: cam.y, z: cam.z }, 0.3, (c) => { for (let i = -1; i < 4; i++) P.put(c, P.layer('lanemid', -200, 300, 1800, 620, (x) => { const f = (q) => 650 + Math.sin((q / 1400) * TAU) * 22; P.hill(x, -200, 1600, f, 920, '#93b870', '#83ad62', 3, { tex: 200 }); P.treeline(x, 0, 1380, f, ['#4f7a4c', '#6b9656', '#9fbb68', '#dbe08c'], 6, 26, 26, 52); }), i * 1400); });
    V(ctx, cam, 1, (c) => {
      const i0 = Math.floor((cam.x - 1300) / 1400), i1 = Math.floor((cam.x + 1300) / 1400);
      for (let i = i0; i <= i1; i++) P.put(c, P.layer('lane' + i, -260, -60, 1920, 1280, chunk(i + 2)), i * 1400);
      for (let i = i0; i <= i1; i++) P.smoke(c, i * 1400 + 560 + ((i + 2) % 2 === 1 && i + 2 !== 1 ? -184 : 184), 736 - 433 * 1, t, i + 9, 0.35);
      // baker in his window (chunk index 1 -> i=-1 -> moved to be passed at ev.bakerWave)
      const shopX = -1400 + 560; void shopX;
      const ducksX = X.laneX(ev.ducks) + 420;
      const LT = X.L.day;
      const wv = ease.outBack(clamp((t - ev.bakerWave + 0.6) / 0.6)) * (1 - clamp((t - ev.bakerWave - 4) / 0.6)); const bkx = X.laneX(ev.bakerWave) + 260;
      P.lit(c, [bkx - 260, 420, 560, 430], (z) => { z.fillStyle = '#8a5d3f'; z.fillRect(bkx - 200, 500, 12, 290); z.fillRect(bkx + 188, 500, 12, 290); }, LT);
      C.put(c, 'baker', { x: bkx, y: 790, s: 0.82, t, f: -1, wave: wv, noShadow: true }, LT);
      P.lit(c, [bkx - 260, 400, 560, 440], (z) => { P.poly(z, [[bkx - 220, 706], [bkx + 220, 706], [bkx + 208, 800], [bkx - 208, 800]], '#a9714a', '#4a3328', 4); for (let q = -3; q < 4; q++) { z.fillStyle = 'rgba(70,36,22,0.35)'; z.fillRect(bkx + q * 60, 712, 4, 86); } P.poly(z, [[bkx - 236, 690], [bkx + 236, 690], [bkx + 236, 712], [bkx - 236, 712]], '#c08a58', '#4a3328', 4); for (let q = 0; q < 9; q++) { const a = bkx - 190 + q * 46; P.el(z, a, 678, 25, 16, ['#d99a52', '#c9823f', '#e8b878'][q % 3], '#6b3f1c', 3, q % 2 ? 0.1 : -0.1); P.curve(z, [[a - 10, 674], [a, 668], [a + 10, 674]], '#f6dba8', 3); } for (let q = 0; q < 10; q++) { z.fillStyle = q % 2 ? '#f7ead0' : '#b5554a'; z.beginPath(); z.moveTo(bkx - 214 + q * 43, 440); z.lineTo(bkx - 171 + q * 43, 440); z.lineTo(bkx - 184 + q * 46, 506); z.quadraticCurveTo(bkx - 207 + q * 46, 534, bkx - 230 + q * 46, 506); z.fill(); z.strokeStyle = '#4a3328'; z.lineWidth = 3; z.stroke(); } }, LT); P.shadow(c, bkx, 802, 250, 18, 0.3);
      // ducks: a mother and four ducklings who never hurry
      const dxx = ducksX + (t - ev.ducks) * 34; for (let i = 4; i >= 0; i--) { const q = dxx - i * 78 - (i ? 30 : 0), qk = [ev.ducks + 3.2, ev.ducks + 8.2].reduce((a, w) => a + pulse(t, w + i * 0.14, 5), 0); C.put(c, 'duck', { x: q, y: 800 + (i % 2) * 3 - pulse(t, ev.ducks + 3.2, 6) * 6 * (i ? 1 : 0), s: i ? 0.52 : 0.95, baby: i > 0, p: (t * 34) / (36 * (i ? 0.52 : 0.95)), quack: qk }, LT); }
      // Biscuit says hello to everybody, twice
      const h0 = ev.ducks + 2.2; const off = U.keys(t, [[T(18), 220], [h0, 250], [h0 + 1.3, -330, io], [h0 + 2.6, -380, io], [h0 + 4.4, 280, io], [h0 + 5.2, 280], [h0 + 6.6, -640, io], [h0 + 7.6, -700, io], [h0 + 10, 260, io], [T(26), 250]]);
      const o2 = U.keys(t + 0.05, [[T(18), 220], [h0, 250], [h0 + 1.3, -330, io], [h0 + 2.6, -380, io], [h0 + 4.4, 280, io], [h0 + 5.2, 280], [h0 + 6.6, -640, io], [h0 + 7.6, -700, io], [h0 + 10, 260, io], [T(26), 250]]);
      const vel = (o2 - off) / 0.05 + V0; const gx = bx + off; const fast = Math.abs(vel) > 300;
      const dogO = { x: gx, y: 900, s: 0.82, f: vel < -20 ? -1 : 1, walk: Math.abs(vel) < 30 ? null : fast ? t * 2.4 : X.dw(gx, 0.82), run: fast ? 1 : 0, mouth: 0.5, ear: fast ? 0.7 : 0.1, eyes: Math.abs(vel) < 60 ? 'happy' : 'open', hop: fast ? 6 * Math.abs(Math.sin(t * 7.5)) : 0 };
      X.dog(c, dogO, LT);
      const waving = t > ev.bakerWave && t < ev.bakerWave + 2.4; X.boy(c, { x: bx, y: 916, s: 0.88, walk: X.bw(bx, 0.88), basket: { a: 0 }, mouth: waving ? 'open' : t > h0 && t < h0 + 8 ? 'grin' : 'smile', eyes: waving ? 'happy' : 'open', look: [0.4, 0], headRot: waving ? -0.1 : 0.02, handF: waving ? [86 + Math.sin(t * 9) * 12, -300] : null }, LT);
      C.butterfly(c, bx + 160 + Math.sin(t * 0.9) * 130, 560 + Math.sin(t * 1.7) * 40, 0.6, t, '#f2b84b', 1);
    });
    V(ctx, cam, 1.35, (c) => { for (let i = Math.floor((cam.x * 1.35 - 2600) / 900); i < (cam.x * 1.35 + 1600) / 900; i++) P.put(c, P.layer('lanefg' + (((i % 3) + 3) % 3), -200, 700, 1100, 500, (x) => { const n = ((i % 3) + 3) % 3, r = P.rng(700 + n); P.bush(x, 200, 1130, 1.1, ['#2f5a3c', '#44743e', '#6f984a', '#b9c66a'], 800 + n); P.blades(x, 0, 700, 1150, 150, ['#3f7040', '#5a8f46', '#2f5a3c'], r, 60, 10); for (let q = 0; q < 9; q++) P.flower(x, 100 + r() * 560, 1040 - r() * 60, 15, ['#fff1dc', '#f4a7b4', '#e4635a'][q % 3]); }, { blur: 4 }), i * 900 - cam.x * 0.35 + 336 * 0 , 0); });
    P.rays(ctx, -80, -120, t, { al: 0.07, a0: 0.4, a1: 1.1 }); P.motes(ctx, t, 18, '#fff2c4', 0.35, 13); P.grade(ctx, [[0, '#fff0c0'], [1, '#7a8ab0']], 'soft-light', 0.2);
  };
})();
