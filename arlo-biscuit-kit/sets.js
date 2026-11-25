// SETS: the locations of Arlo & Biscuit as reusable functions. Read API.md first.
// SET.name(ctx, cam, t, o) draws the whole set with its light; o.actors(c) draws the characters at the right depth.
(function () {
  const U = globalThis.U, G = globalThis.G, P = globalThis.P, C = globalThis.C; const { clamp, lerp, ease, pulse } = U;
  const V = P.view, TAU = P.TAU; const SET = (globalThis.SET = {});
  SET.bw = (d, s) => d / (160 * s); SET.dw = (d, s) => d / (104 * s);
  SET.L = {
    dawn: { light: '#ffd9a0', la: 0.4, shade: '#7a6aa8', sa: 0.36, dir: 1 },
    room: { light: '#ffe3a8', la: 0.42, shade: '#5c3a58', sa: 0.42, dir: -1 },
    day: { light: '#fff1c4', la: 0.34, shade: '#5d6aa0', sa: 0.28, dir: -1 },
    noon: { light: '#fff3c8', la: 0.34, shade: '#4c6a7a', sa: 0.28, dir: -1 },
    gold: { light: '#ffd88a', la: 0.42, shade: '#7a4a5a', sa: 0.32, dir: -1 },
    rain: { light: '#cfe0ea', la: 0.2, shade: '#33456a', sa: 0.42, dir: -1, tint: '#5a7390', ta: 0.2 },
    dusk: { light: '#ffb46a', la: 0.45, shade: '#4a2a5c', sa: 0.6, dir: 1, tint: '#6a3350', ta: 0.22 },
    fire: { light: '#ffc46e', la: 0.48, shade: '#40264a', sa: 0.5, dir: -1 },
  };
  SET.boy = (ctx, o, L) => C.put(ctx, 'boy', { blink: P.blink(G.t, 1), t: G.t, ...o }, L);
  SET.dog = (ctx, o, L) => C.put(ctx, 'dog', { blink: P.blink(G.t, 2.3), t: G.t, mouth: 0.35, ...o }, L);
  SET.nana = (ctx, o, L) => C.put(ctx, 'nana', { blink: P.blink(G.t, 3.1), t: G.t, ...o }, L);
  for (const w of ['baker', 'hedgehog', 'bird', 'duck']) SET[w] = (ctx, o, L) => C.put(ctx, w, { t: G.t, ...o }, L);

  // ---------- dawn village ----------
  const DAWN_SKY = [[0, '#7fa6d6'], [0.25, '#b9c6e0'], [0.45, '#f6cfae'], [0.58, '#ffe2ad'], [1, '#ffd9a0']];
  SET.dawnVillage = (ctx, cam, t, o = {}) => {
    const k = o.sun ?? 0.5;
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
    V(ctx, cam, 1, (c) => { if (o.actors) o.actors(c); });
    P.rays(ctx, 1180, lerp(520, 420, k), t, { n: 9, len: 1500, al: 0.07, a0: 0.1, a1: 3.0, color: '#ffe0a0' });
    V(ctx, cam, 1.25, (c) => { c.save(); c.translate(Math.sin(t * 0.7) * 6, Math.sin(t * 0.9) * 4); P.bake(c, 'dawnfg', (x) => { const r = P.rng(31); P.branch(x, 2100, -60, 1380, 120, 46, 8, '#5a4038', r, 0.14); P.branch(x, 1800, 30, 1560, 230, 18, 5, '#5a4038', r); for (let i = 0; i < 13; i++) P.clump(x, 1420 + i * 52 + r() * 40, 70 + r() * 110 - i * 4, 56 + r() * 36, 44 + r() * 26, ['#33503c', '#50713f', '#8c9c4c', '#e2c76c'], r, { leaf: 13 }); }, { blur: 3 }); c.restore(); });
    P.fringe(ctx, t, 1110, 110, ['#4b6f3e', '#6a8d46', '#8ea551', '#3d5d3a'], 5, { h: 120, flowers: ['#f9dccf', '#fff3da', '#e3a7c8', '#f4b25f'] });
    P.motes(ctx, t, 34, '#ffe9b0', 0.55, 4);
    P.grade(ctx, [[0, '#ffd7a8'], [1, '#8a6aa0']], 'soft-light', 0.28);
  };

  // ---------- bedroom ----------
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
  SET.quilt = quilt;
  SET.bedroom = (ctx, cam, t, o = {}) => {
    V(ctx, cam, 0.8, (c) => P.bake(c, 'room', room));
    V(ctx, cam, 1, (c) => {
      c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = P.grad(c, 520, 360, 1300, 900, [[0, 'rgba(255,220,150,0.42)'], [1, 'rgba(255,220,150,0)']]); c.beginPath(); c.moveTo(420, 230); c.lineTo(660, 260); c.lineTo(1520, 800); c.lineTo(1120, 1000); c.fill(); c.restore();
      // bed frame
      P.poly(c, [[1690, 900], [1690, 520], [1760, 500], [1790, 520], [1790, 960], [1690, 960]], '#8a5638', '#4a2d20', 5); P.el(c, 1740, 500, 34, 30, '#a96c46', '#4a2d20', 5);
      P.poly(c, [[1000, 800], [1720, 800], [1720, 930], [1000, 930]], '#8a5638', '#4a2d20', 5); P.poly(c, [[972, 780], [1012, 770], [1012, 966], [972, 966]], '#a96c46', '#4a2d20', 5);
      P.blob(c, [[1010, 800], [1020, 742], [1700, 720], [1716, 800]], '#f1e2c8', '#4a2d20', 4);
      P.blob(c, [[1130, 752], [1146, 640], [1290, 604], [1420, 640], [1440, 740], [1290, 772]], '#fbf3e2', '#4a2d20', 4.5); P.curve(c, [[1180, 660], [1230, 700], [1200, 740]], 'rgba(150,120,110,0.5)', 3);
      if (o.actors) o.actors(c);
      if (o.quilt !== false) P.lit(c, [960, 620, 800, 320], (z) => quilt(z, t, Math.sin(t * 1.5) * 3), SET.L.room);
      if (o.front) o.front(c);
    });
    P.motes(ctx, t, 26, '#ffe6b0', 0.5, 9, 0.6); P.grade(ctx, [[0, '#ffcf8a'], [1, '#6a3a60']], 'soft-light', 0.3);
  };

  // ---------- day fields (far background) and cottage yard ----------
  SET.fields = (c, cam, t) => {
    V(c, cam, 0.1, (q) => { P.bake(q, 'daysky', (x) => { P.sky(x, [[0, '#6fb0dd'], [0.5, '#b7dcec'], [0.75, '#f3efd6'], [1, '#f7e6c0']]); }); [[300, 200, 1.5, 4], [1180, 130, 1.9, 8], [1750, 300, 1.2, 13]].forEach(([a, b, sc, n], i) => P.put(q, P.layer('cl' + n, -300, -160, 600, 320, (x) => P.cloud(x, 0, 0, 1, '#ffffff', '#c9d6e6', n)), a + t * (4 + i), b)); });
    V(c, cam, 0.25, (q) => P.bake(q, 'yardfar', (x) => { P.hill(x, -460, 2380, (z) => 560 + Math.sin(z * 0.003) * 50, 1300, '#a9c3a0', '#9dbb80', 1); const f = (z) => 640 + Math.sin(z * 0.0025 + 2) * 46; P.hill(x, -460, 2380, f, 1300, '#8db574', '#7aa55e', 2, { fields: true }); P.treeline(x, -460, 2380, f, ['#567c50', '#6f9658', '#9fbb68', '#d6dc8c'], 4, 46, 16, 34); }));
  };
  SET.yard = (ctx, cam, t, o = {}) => {
    SET.fields(ctx, cam, t);
    V(ctx, cam, 0.85, (c) => { P.bake(c, 'yardmid', (x) => { P.meadow(x, -460, 2380, (z) => 748 + Math.sin(z * 0.004) * 8, 1320, ['#4c8046', '#74a450', '#a8c766'], 2, { n: 3600, flowers: ['#fff1dc', '#f4a7b4', '#e4635a', '#b88ad0'], h: 22 }); P.tree(x, 1640, 800, 1.7, P.GREEN, 12, { leaf: 8 }); P.tree(x, 2180, 830, 1.5, P.OLIVE, 15); P.bush(x, 20, 800, 1.6, P.GREEN, 18); P.cottage(x, 560, 782, 2.35, { seed: 8, doorX: 6, thatch: '#b98a4b', plaster: '#f5e6c8', door: '#4f8a86', wins: [[-120, -108], [120, -108]] }); P.road(x, [[440, 792], [730, 792], [900, 850], [1300, 900], [2400, 960], [2400, 1090], [1300, 1010], [700, 900], [420, 840]], '#e3c898', 6, 260); P.bush(x, 940, 800, 1.0, ['#3a6a42', '#5a9048', '#93bb58', '#e8a0b0'], 19); P.bush(x, 1130, 806, 0.8, P.GREEN, 20); const r = P.rng(4); for (let i = 0; i < 46; i++) P.flower(x, 820 + r() * 420, 800 - r() * 46, 8 + r() * 6, ['#f4a7b4', '#fff1dc', '#e4635a', '#b88ad0', '#f2b84b'][i % 5]); P.fence(x, 1240, 2380, 840, 96, '#f0e4cc', 7); }); P.smoke(c, 760, -120, t, 4, 0.4); });
    V(ctx, cam, 1, (c) => { if (o.actors) o.actors(c); });
    P.fringe(ctx, t, 1120, 90, ['#3f7040', '#5a8f46', '#86ad52'], 6, { h: 130, flowers: ['#fff1dc', '#f4a7b4', '#e4635a'] });
    P.rays(ctx, -80, -120, t, { al: 0.09, a0: 0.4, a1: 1.1 }); P.motes(ctx, t, 20, '#fff2c4', 0.4, 3); P.grade(ctx, [[0, '#fff0c0'], [1, '#7a8ab0']], 'soft-light', 0.22);
  };

  // ---------- village lane (endless, 1400 px chunks; the bakery is the chunk at x -1400..0) ----------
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
  SET.lane = (ctx, cam, t, o = {}) => {
    SET.fields(ctx, { x: 960 + (cam.x - 960) * 0.02, y: cam.y, z: cam.z }, t);
    V(ctx, { x: cam.x, y: cam.y, z: cam.z }, 0.3, (c) => { for (let i = -1; i < 4; i++) P.put(c, P.layer('lanemid', -200, 300, 1800, 620, (x) => { const f = (q) => 650 + Math.sin((q / 1400) * TAU) * 22; P.hill(x, -200, 1600, f, 920, '#93b870', '#83ad62', 3, { tex: 200 }); P.treeline(x, 0, 1380, f, ['#4f7a4c', '#6b9656', '#9fbb68', '#dbe08c'], 6, 26, 26, 52); }), i * 1400); });
    V(ctx, cam, 1, (c) => {
      const i0 = Math.floor((cam.x - 1300) / 1400), i1 = Math.floor((cam.x + 1300) / 1400);
      for (let i = i0; i <= i1; i++) P.put(c, P.layer('lane' + i, -260, -60, 1920, 1280, chunk(i + 2)), i * 1400);
      for (let i = i0; i <= i1; i++) P.smoke(c, i * 1400 + 560 + ((i + 2) % 2 === 1 && i + 2 !== 1 ? -184 : 184), 736 - 433 * 1, t, i + 9, 0.35);
      if (o.actors) o.actors(c);
    });
    V(ctx, cam, 1.35, (c) => { for (let i = Math.floor((cam.x * 1.35 - 2600) / 900); i < (cam.x * 1.35 + 1600) / 900; i++) P.put(c, P.layer('lanefg' + (((i % 3) + 3) % 3), -200, 700, 1100, 500, (x) => { const n = ((i % 3) + 3) % 3, r = P.rng(700 + n); P.bush(x, 200, 1130, 1.1, ['#2f5a3c', '#44743e', '#6f984a', '#b9c66a'], 800 + n); P.blades(x, 0, 700, 1150, 150, ['#3f7040', '#5a8f46', '#2f5a3c'], r, 60, 10); for (let q = 0; q < 9; q++) P.flower(x, 100 + r() * 560, 1040 - r() * 60, 15, ['#fff1dc', '#f4a7b4', '#e4635a'][q % 3]); }, { blur: 4 }), i * 900 - cam.x * 0.35 + 336 * 0 , 0); });
    P.rays(ctx, -80, -120, t, { al: 0.07, a0: 0.4, a1: 1.1 }); P.motes(ctx, t, 18, '#fff2c4', 0.35, 13); P.grade(ctx, [[0, '#fff0c0'], [1, '#7a8ab0']], 'soft-light', 0.2);
  };

  // ---------- orchard: one big apple tree ----------
  const TX = 1120, TY = 850, TS = 1.75, BK = [830, 872]; // tree foot, basket
  const ORCH = ['#335f38', '#54873f', '#93b34f', '#dcd877'];
  const hang = [[-250, -452], [-170, -410], [-60, -440], [40, -400], [150, -430], [240, -404], [-300, -520], [90, -520], [-120, -560], [210, -540], [-20, -620], [300, -500], [-210, -640], [130, -650]];
  const orchBg = (ctx, cam, t, ev) => {
    SET.fields(ctx, cam, t);
    V(ctx, cam, 0.55, (c) => P.bake(c, 'orchmid', (x) => { P.meadow(x, -460, 2380, (z) => 715 + Math.sin(z * 0.003) * 10, 1320, ['#6f9c50', '#8db65c', '#b9d078'], 4, { n: 1600, h: 16 }); const r = P.rng(8); for (let i = 0; i < 9; i++) { const a = -380 + i * 340, b = 752 + (i % 2) * 26, sc = 0.72 + (i % 2) * 0.2; P.shadow(x, a, b + 4, 140 * sc, 22 * sc, 0.28); P.tree(x, a, b, sc, ['#4b7448', '#6b9650', '#a3bd62', '#dcd98a'], 100 + i, { leaf: 12, h: 210, w: 30 }); for (let q = 0; q < 16; q++) { const u = r() * TAU, v = Math.sqrt(r()); P.el(x, a + Math.cos(u) * 170 * sc * v, b - 320 * sc + Math.sin(u) * 110 * sc * v, 8 * sc, 8 * sc, '#d24a36', 'rgba(80,30,30,0.5)', 1.5); } } P.fence(x, -460, 2380, 742, 46, '#cbb084', 2); }));
    V(ctx, cam, 0.92, (c) => P.bake(c, 'orchground', (x) => { P.meadow(x, -460, 2380, (z) => 806 + Math.sin(z * 0.004 + 1) * 10, 1320, ['#457a42', '#6fa04c', '#a5c566'], 5, { n: 3600, h: 26, flowers: ['#fff1dc', '#f4a7b4', '#f2d06b'] }); P.shadow(x, TX + 30, 862, 460, 60, 0.4); const r = P.rng(3); for (let i = 0; i < 12; i++) P.apple(x, 660 + r() * 1000, 900 + r() * 120, 13, r() * 6, '#c24432'); }));
    V(ctx, cam, 1, (c) => {
      const sh = t > ev.bump ? Math.sin((t - ev.bump) * 26) * 9 * Math.exp(-(t - ev.bump) * 2.6) : 0;
      P.put(c, P.layer('orchtrunk', 560, 200, 1120, 720, (x) => { const r = P.rng(77); P.trunk(x, TX, TY, 470, 74, '#6f4b37', r, 14); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.42; P.branch(x, TX + 14, TY - 440, TX + 14 + Math.cos(a) * 300, TY - 440 + Math.sin(a) * 230, 40, 10, '#5f402f', r); } }));
      c.save(); c.translate(sh + Math.sin(t * 0.8) * 4, Math.sin(t * 1.1) * 2);
      P.put(c, P.layer('orchcrown', TX - 640, TY - 1010, 1280, 800, (x) => { const r = P.rng(78), cl = []; for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU + r() * 0.4, q = i % 3 === 0 ? 0.35 : 0.86; cl.push([TX + Math.cos(a) * 340 * q, TY - 620 + Math.sin(a) * 190 * q, 150 + r() * 70]); } cl.sort((a, b) => b[1] - a[1]).forEach(([a, b, q]) => P.clump(x, a, b, q * 1.12, q * 0.86, ORCH, r, { leaf: 14 })); }));
      hang.forEach(([a, b], i) => { if (i < 7 && t > ev.bump + 0.05 + i * 0.02 && t > ev.apples[i].t - 0.62) return; const w = Math.sin(t * 1.4 + i) * 0.1; P.apple(c, TX + a, TY + b, 25, w); });
      c.restore();
    });
  };
  SET.ORCH = { tree: [TX, TY], basket: BK, hang }; // hang: apples relative to the tree foot (the first 7 can fall)
  SET.orchard = (ctx, cam, t, o = {}) => {
    orchBg(ctx, cam, t, { bump: o.bump ?? 1e9, apples: Array.from({ length: 7 }, (_, i) => ({ t: (o.falls && o.falls[i]) ?? 1e9 })) });
    V(ctx, cam, 1, (c) => { if (o.actors) o.actors(c); });
    P.fringe(ctx, t, 1120, 80, ['#3f7040', '#5a8f46', '#86ad52'], 16, { h: 130, flowers: ['#fff1dc', '#f2d06b', '#f4a7b4'] });
    P.rays(ctx, 60, -160, t, { al: 0.1, a0: 0.3, a1: 1.2 }); P.leaves(ctx, t, 7, ['#93b34f', '#dcd877', '#e0a64a'], 4, 0.8); P.motes(ctx, t, 22, '#fff2c4', 0.45, 17); P.grade(ctx, [[0, '#fff0b8'], [1, '#6a8a8a']], 'soft-light', 0.24);
  };

  // ---------- blackberry hedge ----------
  const BR = ['#2c5238', '#447442', '#79a04e', '#c6cf74'];
  const berries = []; { const r = U.mulberry32(5); for (let i = 0; i < 90; i++) berries.push([r() * 2100 - 90, 440 + r() * 250, 10 + r() * 8, r() < 0.78 ? 1 : 0]); }
  const hedgeBg = (ctx, cam, t) => {
    V(ctx, cam, 0.1, (c) => P.bake(c, 'goldsky', (x) => { P.sky(x, [[0, '#7fb6d9'], [0.4, '#d5e2d4'], [0.6, '#ffeec2'], [1, '#ffe2a6']]); P.cloud(x, 400, 190, 1.5, '#fff8e6', '#e8d2b8', 5); P.cloud(x, 1500, 130, 1.4, '#fff8e6', '#e8d2b8', 6); }));
    V(ctx, cam, 0.3, (c) => P.bake(c, 'hedgefar', (x) => { P.hill(x, -460, 2380, (z) => 420 + Math.sin(z * 0.003) * 50, 1300, '#b3c48c', '#a0bb78', 1); const f = (z) => 500 + Math.sin(z * 0.0025 + 2) * 40; P.hill(x, -460, 2380, f, 1300, '#9dbb70', '#86a85c', 2, { fields: true }); P.treeline(x, -460, 2380, f, ['#5f7f4c', '#7f9c58', '#b1bf6c', '#e6dc8e'], 4, 40, 18, 36); }));
    V(ctx, cam, 0.95, (c) => P.bake(c, 'hedge', (x) => {
      P.meadow(x, -460, 2380, 742, 1320, ['#4b7c42', '#76a24c', '#adc664'], 3, { n: 3200, h: 28, flowers: ['#fff1dc', '#e8a0c0', '#f2d06b'] });
      P.wallStone(x, -460, 2380, 792, 96, 6, ['#a3978a', '#c9bca6']);
      const r = P.rng(9); for (let i = 0; i < 40; i++) { P.clump(x, -440 + i * 72 + r() * 30, 480 + Math.sin(i * 0.7) * 30 + r() * 40, 120 + r() * 46, 110 + r() * 36, BR, r, { leaf: 15 }); } for (let i = 0; i < 40; i++) P.clump(x, -440 + i * 72 + r() * 30, 610 + r() * 50, 110 + r() * 40, 90 + r() * 30, BR, r, { leaf: 15 });
      for (let i = 0; i < 26; i++) { const a = -300 + r() * 2600, b = 420 + r() * 260; x.strokeStyle = '#7a4a4a'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a + 60, b - 120, a + 150, b - 110, a + 220, b + 10 + r() * 70); x.stroke(); for (let q = 0; q < 7; q++) P.leaf(x, a + q * 34, b - 70 * Math.sin((q / 6) * Math.PI) + (r() - 0.5) * 22, 19, BR[1 + (q % 3)], r() * 6); }
      for (let i = 0; i < 46; i++) { const a = -400 + r() * 2700, b = 430 + r() * 260; P.flower(x, a, b, 10, '#fff6ee'); }
      berries.forEach(([a, b, q, rp]) => P.berry(x, a, b, q, rp));
      P.blades(x, -460, 2380, (z) => 800 + r() * 14, 54, ['#4b7c42', '#76a24c', '#3a6a3e'], r, 520, 7);
    }));
  };
  SET.hedge = (ctx, cam, t, o = {}) => {
    hedgeBg(ctx, cam, t);
    V(ctx, cam, 1, (c) => { if (o.actors) o.actors(c); });
    V(ctx, cam, 1.3, (c) => P.put(c, P.layer('hedgefg', -300, 760, 2700, 560, (x) => { const r = P.rng(41); for (let i = 0; i < 9; i++) if (i % 4 !== 2) { P.blades(x, -260 + i * 290, 20 + i * 290, 1240, 190, ['#3f7040', '#5a8f46', '#2f5a3c', '#86ad52'], r, 60, 12); for (let q = 0; q < 4; q++) P.flower(x, -200 + i * 290 + r() * 240, 1090 + r() * 40, 18, ['#fff1dc', '#e8a0c0', '#f2d06b'][q % 3]); } }, { blur: 4 })));
    P.rays(ctx, 1980, -160, t, { al: 0.13, a0: 1.95, a1: 2.8, color: '#ffdf9a' }); P.motes(ctx, t, 34, '#ffe9a8', 0.6, 21); P.grade(ctx, [[0, '#ffdf9a'], [1, '#8a6a5a']], 'soft-light', 0.34);
  };

  // ---------- stream with five stepping stones ----------
  const ST = [[600, 862], [722, 876], [842, 862], [962, 878], [1082, 864]];
  const streamBg = (ctx, cam, t, hops) => {
    SET.fields(ctx, cam, t);
    V(ctx, cam, 0.6, (c) => P.bake(c, 'streammid', (x) => { P.meadow(x, -460, 2380, (z) => 690 + Math.sin(z * 0.004) * 12, 1320, ['#5f9450', '#82b05a', '#b3cf76'], 6, { n: 1600, h: 18 }); [[-200, 0.95, 1], [140, 1.1, 2], [520, 0.8, 0], [1480, 0.9, 1], [1840, 1.1, 2], [2200, 1, 0]].forEach(([a, q, n]) => P.tree(x, a, 730, q, [P.GREEN, ['#3d6a4a', '#5f9054', '#9cb964', '#dfe08e'], P.OLIVE][n], 130 + a, { leaf: 11 })); P.bush(x, 760, 730, 0.8, P.GREEN, 4); P.bush(x, 1220, 726, 0.9, P.GREEN, 5); }));
    V(ctx, cam, 1, (c) => {
      P.put(c, P.layer('water', -460, 700, 2840, 620, (x) => { x.fillStyle = P.grad(x, 0, 720, 0, 1320, [[0, '#a9d8dc'], [0.25, '#6fb8c4'], [0.6, '#4a97ad'], [1, '#2f6f8f']]); x.fillRect(-460, 716, 2840, 620); const r = P.rng(5); for (let i = 0; i < 260; i++) { const b = 722 + Math.pow(r(), 1.3) * 500, w = 14 + (b - 720) * 0.22; x.fillStyle = P.a(r() < 0.5 ? '#d8f2ee' : '#2f7a92', 0.22); P.dab(x, -300 + r() * 2500, b, w, 0, 0.1); } }));
      // moving glints
      for (let i = 0; i < 70; i++) { const h = (q) => U.hash(i, q, 31), b = 728 + Math.pow(h(1), 1.4) * 380, kk = (b - 720) / 380, sp = 40 + kk * 90, x = ((h(2) * 2100 + t * sp) % 2100) - 100, w = (14 + kk * 60) * (0.6 + 0.4 * Math.sin(t * 2 + h(3) * 9)); c.fillStyle = `rgba(240,255,250,${0.2 + 0.4 * h(4)})`; c.beginPath(); c.ellipse(x, b, w, 1.5 + kk * 3, 0, 0, TAU); c.fill(); }
      P.bake(c, 'banks', (x) => {
        x.save(); x.beginPath(); x.moveTo(-460, 600); x.lineTo(2380, 600); x.lineTo(2380, 812); for (let q = 2380; q >= -460; q -= 40) x.lineTo(q, 808 + Math.sin(q * 0.011) * 8); x.closePath(); x.clip(); P.meadow(x, -460, 2380, (q) => 702 + Math.sin(q * 0.005) * 9, 840, ['#5a924a', '#7aa852', '#aecb70'], 9, { n: 1500, h: 22, flowers: ['#fff1dc', '#f4a7b4'] }); x.restore(); { const rr = P.rng(44); for (let q = -440; q < 2380; q += 34 + rr() * 30) P.el(x, q, 810 + Math.sin(q * 0.011) * 8 + rr() * 5, 18 + rr() * 12, 9 + rr() * 4, P.mix('#8f8a84', '#c9c0b2', rr()), 'rgba(60,50,50,0.45)', 2.5); P.blades(x, 520, 1180, (z) => 808 + rr() * 6, 46, ['#4c8046', '#6fa04c', '#86ad52'], rr, 150, 6); } x.save(); x.beginPath(); x.moveTo(-460, 800); x.bezierCurveTo(200, 800, 420, 806, 500, 842); x.bezierCurveTo(560, 880, 500, 960, 380, 1010); x.bezierCurveTo(260, 1070, 240, 1200, 220, 1320); x.lineTo(-460, 1320); x.closePath(); x.clip(); P.meadow(x, -460, 640, 780, 1320, ['#457a42', '#6fa04c', '#a5c566'], 7, { n: 1400, h: 28, flowers: ['#fff1dc', '#f4a7b4', '#f2d06b'] }); x.restore();
        x.save(); x.beginPath(); x.moveTo(2380, 796); x.bezierCurveTo(1600, 796, 1290, 806, 1200, 842); x.bezierCurveTo(1150, 880, 1230, 960, 1420, 1010); x.bezierCurveTo(1640, 1070, 1700, 1200, 1720, 1320); x.lineTo(2380, 1320); x.closePath(); x.clip(); P.meadow(x, 1100, 2380, 776, 1320, ['#457a42', '#6fa04c', '#a5c566'], 8, { n: 1800, h: 28, flowers: ['#fff1dc', '#b88ad0', '#f2d06b'] }); x.restore();
        x.strokeStyle = '#7a6248'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(500, 842); x.bezierCurveTo(560, 880, 500, 960, 380, 1010); x.bezierCurveTo(260, 1070, 240, 1200, 220, 1320); x.moveTo(1200, 842); x.bezierCurveTo(1150, 880, 1230, 960, 1420, 1010); x.bezierCurveTo(1640, 1070, 1700, 1200, 1720, 1320); x.stroke();
        const r = P.rng(12); for (let i = 0; i < 26; i++) { const u = i / 26, left = i % 2; const a = left ? lerp(500, 260, u) : lerp(1200, 1650, u), b = lerp(850, 1100, u); P.el(x, a + (r() - 0.5) * 40, b, 18 + u * 20, 11 + u * 11, P.mix('#8f8a84', '#c9c0b2', r()), 'rgba(60,50,50,0.5)', 3); }
        // plum tree on the far right bank, leaning over the water
        P.trunk(x, 1560, 812, 330, 44, '#5a3f3a', r, -50); P.branch(x, 1512, 500, 1120, 420, 30, 8, '#5a3f3a', r); P.branch(x, 1512, 490, 1650, 300, 26, 8, '#5a3f3a', r); [[1500, 400, 130], [1620, 330, 130], [1380, 350, 120], [1250, 390, 100], [1130, 410, 78], [1700, 430, 110], [1480, 270, 120]].forEach(([a, b, q]) => P.clump(x, a, b, q, q * 0.78, ['#3b4a4a', '#5a6a4c', '#93924f', '#d9b86c'], r, { leaf: 11 })); for (let i = 0; i < 26; i++) P.plum(x, 1090 + r() * 640, 360 + r() * 140, 11 + r() * 4, r() - 0.5);
        P.blades(x, 1180, 1330, 842, 90, ['#4c8046', '#6fa04c', '#86ad52'], r, 60, 7); P.blades(x, 400, 510, 846, 80, ['#4c8046', '#6fa04c', '#86ad52'], r, 46, 7);
      });
      ST.forEach(([a, b], i) => { c.fillStyle = 'rgba(220,245,245,0.5)'; c.beginPath(); c.ellipse(a, b + 12, 62 + Math.sin(t * 3 + i) * 4, 15, 0, 0, TAU); c.fill(); const dip = hops[i] !== undefined ? pulse(t, hops[i], 6) * 6 : 0; P.put(c, P.layer('stone' + i, a - 80, b - 40, 160, 90, (x) => { P.el(x, a, b + 6, 56, 24, '#6f6a68', '#4a4240', 3.5); P.el(x, a, b - 2, 54, 20, '#a9a196', null); P.el(x, a - 8, b - 6, 36, 11, '#cfc7b8', null); const r = P.rng(i + 4); for (let q = 0; q < 14; q++) { x.fillStyle = P.a('#6f984a', 0.7); P.dab(x, a - 44 + r() * 30, b - 4 + r() * 14, 7, 0, 0.5); } }), 0, dip); });
    });
  };
  const drop = (c, x, y, r, al = 0.9) => { c.fillStyle = `rgba(225,246,250,${al})`; c.beginPath(); c.ellipse(x, y, r, r * 1.25, 0, 0, TAU); c.fill(); };
  const splash = (c, x, y, a, sc = 1, seed = 1) => { if (a < 0 || a > 1.3) return; for (let i = 0; i < 46; i++) { const h = (q) => U.hash(seed, i, q), vx = (h(1) - 0.5) * 560 * sc, vy = -(260 + h(2) * 460) * sc, px = x + vx * a, py = y + vy * a + 640 * a * a; if (py < y + 20) drop(c, px, py, (3 + h(3) * 8) * sc, 0.9 * (1 - a / 1.3)); } for (let q = 0; q < 3; q++) { const rr = (a - q * 0.12) * 330 * sc; if (rr > 0) { c.strokeStyle = `rgba(235,250,250,${0.7 * (1 - a / 1.3)})`; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y, rr, rr * 0.24, 0, 0, TAU); c.stroke(); } } };
  SET.STONES = ST; SET.splash = splash;
  SET.stream = (ctx, cam, t, o = {}) => {
    streamBg(ctx, cam, t, o.hops || []);
    V(ctx, cam, 1, (c) => { if (o.actors) o.actors(c); });
    P.fringe(ctx, t, 1130, 60, ['#3f7040', '#5a8f46', '#86ad52'], 26, { h: 150, x0: -80, x1: 420 }); P.fringe(ctx, t, 1130, 60, ['#3f7040', '#5a8f46', '#86ad52'], 27, { h: 150, x0: 1500, x1: 2000, flowers: ['#b88ad0', '#fff1dc'] });
    P.rays(ctx, 60, -160, t, { al: 0.09, a0: 0.3, a1: 1.2 }); P.motes(ctx, t, 20, '#fff6d8', 0.4, 23); P.grade(ctx, [[0, '#fff0c8'], [1, '#5a8a9a']], 'soft-light', 0.22);
  };

  // ---------- great oak, dry or in the rain ----------
  const rainbow = (c, x, y, r, al) => { if (al <= 0) return; c.save(); ['#ff8a7a', '#ffc88a', '#fff0a0', '#b0eab0', '#9ad0ff', '#c8b0ff'].forEach((q, i) => { c.strokeStyle = P.a(q, 0.42 * al); c.lineWidth = r * 0.033; c.beginPath(); c.arc(x, y, r - i * r * 0.03, Math.PI, TAU); c.stroke(); }); c.restore(); };
  SET.rainbow = rainbow;
  SET.oak = (ctx, cam, t, o = {}) => {
    const wet = o.wet ?? 0, clr = o.clear ?? 1 - wet, s = { n: o.close ? 1 : 0 };
    V(ctx, cam, 0.08, (c) => { P.bake(c, 'rainsky', (x) => { P.sky(x, [[0, '#8496ac'], [0.5, '#aebac4'], [1, '#cfd3cc']]); for (let i = 0; i < 9; i++) P.cloud(x, -200 + i * 300, 120 + (i % 3) * 90, 1.7, '#c2ccd6', '#8593a6', 30 + i, 0.8); }); if (clr > 0) { c.save(); c.globalAlpha = clr; P.bake(c, 'clearsky', (x) => { P.sky(x, [[0, '#7fb8de'], [0.5, '#cfe6ea'], [1, '#fff0cc']]); P.cloud(x, 300, 220, 1.6, '#ffffff', '#cfd8e4', 41); P.cloud(x, 1500, 180, 1.4, '#ffffff', '#cfd8e4', 42); }); c.restore(); rainbow(c, 430, 820, 560, (o.rainbow ?? 0)); } });
    V(ctx, cam, 0.3, (c) => P.bake(c, 'rainfar', (x) => { P.hill(x, -460, 2380, (z) => 520 + Math.sin(z * 0.003 + 1) * 50, 1300, '#93a8a6', '#8aa08e', 1); const f = (z) => 610 + Math.sin(z * 0.0025 + 3) * 40; P.hill(x, -460, 2380, f, 1300, '#7f9c7c', '#6f916c', 2, { fields: true }); P.treeline(x, -460, 2380, f, ['#4a6b58', '#5f8264', '#87a27a', '#b4bf94'], 4, 40, 18, 36); }));
    if (wet > 0) P.mist(ctx, 640, 90, '#d4dde2', 0.4 * wet, t, 4);
    V(ctx, cam, 0.9, (c) => P.bake(c, 'rainmead', (x) => { P.meadow(x, -460, 2380, (z) => 752 + Math.sin(z * 0.004) * 10, 1320, ['#3c6a46', '#5b8c50', '#8cb068'], 3, { n: 3600, h: 26, flowers: ['#e8e4dc', '#d09ab0'] }); P.shadow(x, 1140, 862, 620, 80, 0.45); P.road(x, [[-460, 900], [200, 920], [520, 960], [560, 1010], [300, 1060], [-460, 1080]], '#9c8c76', 5, 120); P.el(x, 300, 985, 130, 20, '#a9bcc6', null); P.el(x, 560, 930, 70, 10, '#a9bcc6', null); }));
    V(ctx, cam, 1, (c) => {
      // puddle rings
      if (wet > 0) for (let i = 0; i < 12; i++) { const a = (t * 0.9 + i * 0.17) % 1, n = Math.floor(t * 0.9 + i * 0.17); const h = (q) => U.hash(i, n, q); const px = 200 + h(1) * 220, py = 975 + h(2) * 22; c.strokeStyle = `rgba(235,245,250,${0.6 * (1 - a) * wet})`; c.lineWidth = 2; c.beginPath(); c.ellipse(px, py, 4 + a * 30, 1 + a * 7, 0, 0, TAU); c.stroke(); }
      P.put(c, P.layer('oakT', 760, 60, 900, 860, (x) => { const r = P.rng(5); P.trunk(x, 1210, 862, 560, 150, '#62483a', r, 10); for (let i = 0; i < 5; i++) P.branch(x, 1210 + (i - 2) * 40, 850, 1210 + (i - 2) * 150, 884, 40, 12, '#57402f', r, 0.1); P.branch(x, 1180, 380, 800, 260, 60, 20, '#57402f', r); P.branch(x, 1240, 380, 1600, 240, 60, 20, '#57402f', r); for (let i = 0; i < 40; i++) { x.fillStyle = P.a('#6f8a4c', 0.5); P.dab(x, 1120 + r() * 60, 500 + r() * 360, 12, r() * 3, 0.5); } }));
      if (o.actors) o.actors(c);
      c.save(); c.translate(Math.sin(t * 0.7) * 5, Math.sin(t * 0.9) * 3); P.put(c, P.layer('oakC', 240, -300, 2000, 800, (x) => { const r = P.rng(6), cl = []; for (let i = 0; i < 24; i++) cl.push([620 + r() * 1220, 30 + r() * 260, 140 + r() * 70]); cl.sort((a, b) => b[1] - a[1]).forEach(([a, b, q]) => P.clump(x, a, b, q * 1.15, q * 0.8, ['#2f5240', '#47704a', '#739058', '#a9b878'], r, { leaf: 15 })); })); c.restore();
    });
    // rain, in three depths
    if (wet > 0) { ctx.save(); ctx.lineCap = 'round'; for (let d = 0; d < 3; d++) { ctx.strokeStyle = `rgba(225,236,244,${(0.2 + d * 0.09) * wet})`; ctx.lineWidth = 1.2 + d * 0.7; ctx.beginPath(); for (let i = 0; i < 130; i++) { const h = (q) => U.hash(i, d, q), v = 760 + d * 340 + h(1) * 160, ln = 26 + d * 18; const y = ((h(2) * 1300 + t * v) % 1300) - 100, x = h(3) * 2100 - 60 - y * 0.1; if (s.n !== 1 && d < 2 && x > 640 && x < 1500 && y > 250) { if (h(4) < 0.85) continue; } if (s.n === 1 && x > 380 && h(5) < 0.8) continue; ctx.moveTo(x, y); ctx.lineTo(x - ln * 0.1, y + ln); } ctx.stroke(); } ctx.restore(); }
    P.grade(ctx, [[0, '#8fa4c0'], [1, '#3a4a66']], 'soft-light', 0.5 * (1 - clr)); if (clr > 0) { P.rays(ctx, 60, -140, t, { al: 0.16 * clr, a0: 0.3, a1: 1.2 }); P.motes(ctx, t, 26, '#fff4d0', 0.6 * clr, 31); P.grade(ctx, [[0, '#fff0c0'], [1, '#8a8a70']], 'soft-light', 0.3 * clr); }
  };

  // ---------- Windy Hill: the climb, and the top with the pear tree ----------
  const HF = (x) => 900 - 300 * Math.exp(-Math.pow((x - 1340) / 620, 2));
  const hillSky = (ctx, cam, t, rb = 0) => { V(ctx, cam, 0.08, (c) => { P.bake(c, 'hillsky', (x) => P.sky(x, [[0, '#6fa9d8'], [0.45, '#bfdcea'], [0.75, '#ffeccb'], [1, '#ffdcae']])); [[250, 300, 1.9, 51], [980, 190, 2.3, 52], [1700, 330, 1.9, 53], [1350, 520, 1.5, 54], [500, 560, 1.4, 55]].forEach(([a, b, q, n], i) => P.put(c, P.layer('hc' + n, -560, -300, 1120, 600, (x) => P.cloud(x, 0, 0, q, '#fffaf0', '#dcd3dc', n)), ((a + t * (7 + i * 2) + 400) % 2700) - 400, b)); rainbow(c, 420, 880, 620, 0.8 * rb); }); };
  const pearLeaf = ['#44663a', '#6c8a40', '#adb24e', '#efdc7c'];
  SET.hillY = HF;
  SET.windyHill = (ctx, cam, t, o = {}) => {
    hillSky(ctx, cam, t, o.rainbow);
      V(ctx, cam, 0.25, (c) => P.bake(c, 'hillfar', (x) => { P.hill(x, -460, 2380, (z) => 800 + Math.sin(z * 0.003) * 40, 1300, '#a9c39a', '#95b47c', 1, { fields: true }); P.treeline(x, -460, 2380, (z) => 820 + Math.sin(z * 0.003) * 40, ['#5f8058', '#7a9a5c', '#a9bd70', '#dedc94'], 4, 50, 12, 26); }));
    V(ctx, cam, 1, (c) => {
        P.bake(c, 'bighill', (x) => { P.meadow(x, -460, 2380, HF, 1320, ['#4f8444', '#7cab50', '#bccb68'], 3, { n: 5200, h: 22, flowers: ['#fff1dc', '#f4a7b4', '#f2d06b', '#b88ad0'] }); x.strokeStyle = 'rgba(232,208,160,0.9)'; x.lineCap = 'round'; for (let i = 0; i < 60; i++) { const u = i / 59, px = lerp(180, 1290, u), py = HF(px) + lerp(130, 14, u) + Math.sin(u * 14) * 12; x.lineWidth = lerp(44, 8, u); x.beginPath(); x.moveTo(px, py); x.lineTo(px + 10, py - 3); x.stroke(); } P.tree(x, 1390, HF(1390) + 6, 0.95, pearLeaf, 7, { leaf: 10, lean: 22, trunk: '#6a4a3a' }); [[180, 0.6], [560, 0.45], [2000, 0.7]].forEach(([a, q], i) => P.bush(x, a, HF(a) + 30, q, P.GREEN, 60 + i)); });
      if (o.pear !== false) P.pear(c, 1330, HF(1390) - 250, 15, 0.1 + Math.sin(t * 1.4) * 0.08, 0.55 + 0.2 * Math.sin(t * 2.6));
      if (o.actors) o.actors(c);
    });
      P.fringe(ctx, t * 1.5, 1130, 120, ['#4b7a3e', '#7fa04c', '#bcb458', '#5f8f46'], 36, { h: 150, flowers: ['#fff1dc', '#f4a7b4', '#b88ad0'] });
    P.rays(ctx, 60, -160, t, { al: 0.1, a0: 0.3, a1: 1.2, color: '#ffe2a0' }); P.motes(ctx, t, 26, '#fff0c0', 0.5, 37); P.grade(ctx, [[0, '#ffe6b0'], [1, '#9a7a6a']], 'soft-light', 0.3);
  };
  SET.hilltop = (ctx, cam, t, o = {}) => {
    hillSky(ctx, cam, t, o.rainbow);
      V(ctx, cam, 0.3, (c) => P.bake(c, 'hillfar2', (x) => { P.hill(x, -460, 2380, (z) => 790 + Math.sin(z * 0.003) * 30, 1300, '#b3c9a6', '#9db986', 1, { fields: true }); }));
    V(ctx, cam, 1, (c) => {
        P.bake(c, 'hilltop', (x) => { P.meadow(x, -460, 2380, (z) => 850 + Math.pow((z - 960) / 1000, 2) * 70, 1320, ['#4f8444', '#7cab50', '#bccb68'], 4, { n: 3800, h: 30, flowers: ['#fff1dc', '#f4a7b4', '#f2d06b', '#b88ad0'] }); const r = P.rng(8); P.trunk(x, 1330, 880, 520, 84, '#6a4a3a', r, 30); P.branch(x, 1340, 400, 880, 330, 54, 14, '#6a4a3a', r, 0.05); P.branch(x, 1370, 380, 1700, 240, 50, 12, '#6a4a3a', r); P.shadow(x, 1300, 884, 360, 36, 0.35); x.fillStyle = '#8a6248'; P.poly(x, [[820, 888], [826, 834], [930, 834], [938, 888]], '#8a6248', '#4a3328', 4); P.el(x, 878, 834, 54, 13, '#d9b484', '#4a3328', 4); P.el(x, 878, 834, 32, 7, null, 'rgba(120,80,50,0.6)', 2.5); });
        c.save(); c.translate(Math.sin(t * 1.1) * 6, Math.sin(t * 1.4) * 3); P.put(c, P.layer('pearC', 700, -220, 1300, 640, (x) => { const r = P.rng(9); [[1000, 180, 130], [1160, 110, 160], [1340, 60, 190], [1520, 120, 170], [1660, 200, 140], [1380, 230, 150], [1220, 260, 110], [900, 240, 90], [1500, -60, 170], [1200, -40, 160]].sort((a, b) => b[1] - a[1]).forEach(([a, b, q]) => P.clump(x, a, b, q * 1.1, q * 0.8, pearLeaf, r, { leaf: 14 })); })); c.restore();
        // nest on the branch + pear
        P.put(c, P.layer('nestS', 980, 270, 200, 110, (x) => { const r = P.rng(3); P.el(x, 1080, 334, 62, 26, '#6b4a34', '#4a3328', 3); for (let i = 0; i < 60; i++) { x.strokeStyle = ['#a9804f', '#7d5a3a', '#c9a468'][i % 3]; x.lineWidth = 3; const a = 1020 + r() * 110, b = 318 + r() * 36; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 10, b + 8, a + 24, b - 2 + r() * 6); x.stroke(); } }));
        if (o.chicks) [1050, 1080, 1110].forEach((a, i) => C.chick(c, { x: a, y: 322, s: 0.5, open: clamp(Math.sin(t * 5 + i * 2)) }));
        if (o.pear !== false) {        c.strokeStyle = '#5a3a22'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(994, 344); c.quadraticCurveTo(1004, 380, 991, 420); c.stroke(); P.leaf(c, 1012, 388, 20, pearLeaf[2], 0.5); P.leaf(c, 980, 372, 18, pearLeaf[1], 2.6); P.pear(c, 985, 468, 30, Math.sin(t * 1.3) * 0.06, 0.45); }
      if (o.actors) o.actors(c);
    });
      P.fringe(ctx, t * 1.5, 1130, 100, ['#4b7a3e', '#7fa04c', '#bcb458', '#5f8f46'], 37, { h: 150, flowers: ['#fff1dc', '#f4a7b4', '#b88ad0'] }); P.leaves(ctx, t * 1.4, 14, ['#adb24e', '#efdc7c', '#e0a64a'], 8, 0.85);
    P.rays(ctx, 60, -160, t, { al: 0.1, a0: 0.3, a1: 1.2, color: '#ffe2a0' }); P.motes(ctx, t, 26, '#fff0c0', 0.5, 37); P.grade(ctx, [[0, '#ffe6b0'], [1, '#9a7a6a']], 'soft-light', 0.3);
  };

  // ---------- sunset road with lamps ----------
  SET.sunset = (ctx, cam, t, o = {}) => {
    V(ctx, cam, 0.06, (c) => { P.bake(c, 'sunsky', (x) => { P.sky(x, [[0, '#4a4a86'], [0.22, '#8a5f9c'], [0.42, '#d9807e'], [0.58, '#f7ae6c'], [0.7, '#ffd68a'], [1, '#ffcf8a']]); [[300, 260, 1.8, 61], [1600, 220, 2, 62], [900, 130, 1.5, 63], [1280, 420, 1.2, 64], [560, 470, 1.2, 65]].forEach(([a, b, q, n]) => P.cloud(x, a, b, q, '#ffb88e', '#a05a8a', n, 0.75)); }); const sy = lerp(560, 640, (o.sun ?? 0.5)); P.glow(c, 1180, sy, 720, '#ffb45e', 0.8, 'screen'); P.el(c, 1180, sy, 150, 150, P.rad(c, 1180, sy, 20, 150, [[0, '#fff6d0'], [0.8, '#ffd884'], [1, '#ffc46a']])); });
    for (let i = 0; i < 7; i++) C.farBird(ctx, 500 + i * 48 + (t - (o.t0 || 0)) * 18 + Math.abs(i - 3) * -20, 250 + Math.abs(i - 3) * 26, 0.9, t + i, '#4a2f55');
    V(ctx, cam, 0.2, (c) => P.bake(c, 'sunfar', (x) => { P.hill(x, -460, 2380, (z) => 640 + Math.sin(z * 0.0026 + 1) * 46, 1300, '#b0688a', '#8a4f78', 1, { tex: 200 }); P.hill(x, -460, 2380, (z) => 700 + Math.sin(z * 0.0034 + 4) * 36, 1300, '#8a4f78', '#6a3f68', 2, { tex: 200 }); }));
    V(ctx, cam, 0.42, (c) => P.bake(c, 'sunvill', (x) => { P.hill(x, -460, 2380, (z) => 770 + Math.sin(z * 0.004 + 2) * 14, 1300, '#6f3f62', '#4f2f52', 3, { tex: 200 }); [[1180, 780, 0.34, 1], [1290, 776, 0.4, 2], [1400, 782, 0.36, 3], [1500, 776, 0.42, 4], [1620, 782, 0.38, 5], [1090, 784, 0.3, 6]].forEach(([a, b, q, n]) => { P.cottage(x, a, b, q, { seed: n, lit: 1, plaster: '#8a5a72', thatch: '#6a4258', door: '#4a3560', stone: false, ivy: false }); }); P.treeline(x, -460, 2380, (z) => 790 + Math.sin(z * 0.004 + 2) * 14, ['#3c2440', '#56304e', '#7c4458', '#b0645c'], 5, 34, 14, 34); }));
    P.mist(ctx, 800, 60, '#ffb88a', 0.28, t, 6);
    V(ctx, cam, 1, (c) => {
      P.bake(c, 'sunground', (x) => { P.meadow(x, -460, 2380, (z) => 832 + Math.sin(z * 0.003) * 12, 1320, ['#33223f', '#4f3150', '#8f5452'], 5, { n: 3600, h: 26, flowers: ['#e89a7a', '#d0809a'] }); x.save(); x.globalAlpha = 0.85; P.road(x, [[-460, 866], [400, 872], [1000, 868], [2380, 862], [2380, 910], [1200, 916], [500, 922], [-460, 916]], '#b0705f', 6, 200); x.restore(); P.fence(x, 1500, 2380, 850, 60, '#6a4050', 3); P.tree(x, 130, 880, 1.7, ['#33203c', '#4c2a48', '#7a4450', '#c87a58'], 31, { trunk: '#3a2438', leaf: 9 }); P.tree(x, 1980, 870, 1.4, ['#33203c', '#4c2a48', '#7a4450', '#c87a58'], 33, { trunk: '#3a2438', leaf: 10 }); });
      [[640, 0], [1080, 1], [1500, 2]].forEach(([a, i]) => { c.strokeStyle = '#33203a'; c.lineWidth = 9; c.beginPath(); c.moveTo(a, 868); c.lineTo(a, 660); c.quadraticCurveTo(a, 636, a + 34, 640); c.stroke(); const fl = 0.75 + 0.08 * Math.sin(t * 7 + i); P.glow(c, a + 34, 676, 170, '#ffc46a', fl * 0.8); P.poly(c, [[a + 18, 654], [a + 50, 654], [a + 46, 698], [a + 22, 698]], '#ffe6a0', '#33203a', 4); });
      if (o.actors) o.actors(c);
    });
    for (let i = 0; i < 26; i++) { const h = (q) => U.hash(i, q, 91), x = h(1) * 1920 + Math.sin(t * 0.5 + h(2) * 9) * 70, y = 620 + h(3) * 420 + Math.sin(t * 0.8 + h(4) * 9) * 36, a = Math.max(0, Math.sin(t * (1 + h(5)) + h(6) * 9)); P.glow(ctx, x, y, 22, '#ffe27a', 0.85 * a); }
    P.fringe(ctx, t, 1130, 110, ['#2c1c38', '#402746', '#56304c'], 46, { h: 140 }); P.grade(ctx, [[0, '#ff9a6a'], [1, '#4a2a6a']], 'soft-light', 0.35);
  };


  // ---------- kitchen by the fire ----------
  const kitch = (x) => {
    x.fillStyle = P.grad(x, 0, -200, 0, 1000, [[0, '#6b4630'], [0.5, '#a06e4a'], [1, '#8a5a3c']]); x.fillRect(-460, -220, 2840, 1520); const r = P.rng(4);
    for (let i = 0; i < 300; i++) { x.fillStyle = P.a(r() < 0.5 ? '#e0b080' : '#5a3826', 0.09); P.dab(x, -400 + r() * 2700, r() * 900 - 100, 30 + r() * 70, r() * 3, 0.5); }
    x.fillStyle = '#4f3222'; for (let i = 0; i < 6; i++) { x.fillRect(-460, -120, 2840, 60); P.poly(x, [[-200 + i * 440, -60], [-150 + i * 440, -60], [-156 + i * 440, 40], [-194 + i * 440, 40]], '#5a3a28', '#3a2418', 4); }
    // hearth
    P.wallStone(x, 60, 560, 900, 700, 8, ['#8f7f74', '#b5a290']); x.fillStyle = '#7d6a60'; x.globalCompositeOperation = 'destination-over'; x.fillRect(40, 200, 540, 700); x.globalCompositeOperation = 'source-over';
    P.poly(x, [[20, 360], [600, 360], [584, 412], [36, 412]], '#6b4530', '#3a2418', 5); P.blob(x, [[140, 900], [140, 620], [200, 520], [310, 490], [420, 520], [480, 620], [480, 900]], '#2c1a18', '#3a2418', 8, 0.8);
    [['#c9603b', 100, 90], ['#e2b04a', 190, 70], ['#5d8a86', 500, 96]].forEach(([c, a, h]) => P.blob(x, [[a - 34, 360], [a - 38, 360 - h * 0.6], [a - 20, 360 - h], [a + 20, 360 - h], [a + 38, 360 - h * 0.6], [a + 34, 360]], c, '#3a2418', 4)); P.el(x, 340, 300, 60, 60, '#f1e2c8', '#3a2418', 5); P.el(x, 340, 300, 44, 44, '#fbf3e2', null); x.strokeStyle = '#3a2418'; x.lineWidth = 5; x.beginPath(); x.moveTo(340, 300); x.lineTo(340, 266); x.moveTo(340, 300); x.lineTo(364, 312); x.stroke();
    // shelf + herbs + pans
    P.poly(x, [[680, 250], [1120, 250], [1120, 276], [680, 276]], '#6b4530', '#3a2418', 4); [['#f1e2c8', 720], ['#c9603b', 790], ['#8fa56a', 860], ['#e2b04a', 930], ['#7c6a9c', 1000], ['#f1e2c8', 1070]].forEach(([c, a], i) => { P.blob(x, [[a - 26, 250], [a - 28, 190], [a - 16, 172 - (i % 2) * 16], [a + 16, 172 - (i % 2) * 16], [a + 28, 190], [a + 26, 250]], c, '#3a2418', 4); x.fillStyle = '#5a3a28'; x.fillRect(a - 17, 160 - (i % 2) * 16, 34, 14); });
    for (let i = 0; i < 4; i++) { const a = 740 + i * 110; x.strokeStyle = '#3a2418'; x.lineWidth = 4; x.beginPath(); x.moveTo(a, 276); x.lineTo(a, 316); x.stroke(); if (i % 2) { P.el(x, a, 362, 44, 44, '#b87848', '#3a2418', 4); P.el(x, a - 8, 354, 26, 26, '#d89a62', null); } else for (let q = 0; q < 14; q++) P.leaf(x, a + (r() - 0.5) * 50, 320 + q * 6, 20, ['#6f984a', '#4c8046', '#8fa56a'][q % 3], r() * 6); }
    x.fillStyle = P.grad(x, 0, 900, 0, 1300, [[0, '#7a4c34'], [1, '#54321f']]); x.fillRect(-460, 900, 2840, 420); for (let i = 0; i < 7; i++) { x.fillStyle = 'rgba(40,20,14,0.35)'; x.fillRect(-460, 912 + i * i * 8 + i * 14, 2840, 4); } x.fillStyle = '#4f3222'; x.fillRect(-460, 884, 2840, 20); P.el(x, 420, 980, 420, 66, '#b5554a', '#3a2418', 4); P.el(x, 420, 980, 350, 53, '#e9c88c', null); P.el(x, 420, 980, 270, 40, '#7c6a9c', null);
  };
  const fire = (c, t) => { for (let i = 0; i < 3; i++) P.poly(c, [[210 + i * 40, 880], [290 + i * 60, 846], [300 + i * 60, 866], [220 + i * 40, 900]], '#6b4530', '#2c1a18', 4); for (let j = 0; j < 3; j++) { const col = ['#f2703a', '#ffb04a', '#fff0a8'][j], sc = [1, 0.68, 0.36][j]; const p = []; for (let i = 0; i <= 8; i++) { const u = i / 8, env = Math.sin(u * Math.PI); p.push([310 + (u - 0.5) * 210 * sc, 878 - env * (190 * sc) * (0.6 + 0.4 * Math.abs(Math.sin(t * 5 + i * 2.2 + j))) - (i % 2) * 34 * sc]); } p.push([310, 892]); c.save(); c.globalAlpha = 0.92; P.blob(c, p, col, null, 0, 1); c.restore(); } P.glow(c, 310, 800, 620 + Math.sin(t * 9) * 20, '#ff9a4a', 0.42 + 0.05 * Math.sin(t * 11)); for (let i = 0; i < 8; i++) { const a = (t * 0.6 + i / 8) % 1; P.el(c, 310 + Math.sin(i * 4 + t * 2) * 60, 840 - a * 260, 3 * (1 - a), 3 * (1 - a), `rgba(255,200,110,${1 - a})`); } };
  const nightSky = (c, x, y, w, h, t) => { c.fillStyle = P.grad(c, 0, y, 0, y + h, [[0, '#1c2450'], [1, '#4a4a86']]); c.fillRect(x, y, w, h); for (let i = 0; i < 40; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.2 + i * 2)); P.el(c, x + U.hash(i, 1) * w, y + U.hash(i, 2) * h * 0.8, 2 + U.hash(i, 3) * 2, 2 + U.hash(i, 3) * 2, `rgba(255,246,215,${a})`); } };
  const windowAt = (c, t, open) => { const x = 1480, y = 220, w = 380, h = 380; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); nightSky(c, x, y, w, h, t); P.glow(c, x + 290, y + 90, 170, '#fff0c0', 0.5); P.el(c, x + 290, y + 90, 36, 36, '#fff6dc'); P.hill(c, x - 10, x + w + 20, (q) => y + 310 + Math.sin(q * 0.02) * 14, y + h, '#2c3460', '#232a50', 2, { tex: 0 }); c.restore(); c.strokeStyle = '#3a2418'; c.lineWidth = 30; c.strokeRect(x, y, w, h); c.strokeStyle = '#8a5a3c'; c.lineWidth = 20; c.strokeRect(x, y, w, h); [0, 1].forEach((q) => { const sw = lerp(190, 60, open); const a = q ? x + w - sw : x; c.strokeStyle = '#8a5a3c'; c.lineWidth = 12; c.strokeRect(a, y, sw, h); c.beginPath(); c.moveTo(a, y + h / 2); c.lineTo(a + sw, y + h / 2); c.stroke(); c.fillStyle = 'rgba(200,220,255,0.08)'; c.fillRect(a, y, sw, h); }); P.poly(c, [[x - 46, y + h], [x + w + 46, y + h], [x + w + 60, y + h + 34], [x - 60, y + h + 34]], '#a8744c', '#3a2418', 5); [[x - 40, 1], [x + w + 40, -1]].forEach(([a, q]) => { P.blob(c, [[a - 50 * q, y - 40], [a + 70 * q, y - 40], [a + 46 * q, y + 120], [a + 10 * q, y + 260], [a + 6 * q, y + 350], [a - 46 * q, y + 350], [a - 56 * q, y + 150]], '#c9604a', '#3a2418', 4, 0.8); for (let i = 0; i < 12; i++) P.el(c, a + (U.hash(i, 8) - 0.5) * 70, y + U.hash(i, 9) * 340, 5, 5, 'rgba(255,240,210,0.55)'); }); };
  const pie = (c, x, y, w, t) => { P.el(c, x, y, w * 0.56, w * 0.14, '#b87848', '#3a2418', 4); P.blob(c, [[x - w * 0.5, y - w * 0.04], [x - w * 0.4, y - w * 0.2], [x, y - w * 0.28], [x + w * 0.4, y - w * 0.2], [x + w * 0.5, y - w * 0.04], [x, y + w * 0.06]], '#e2a552', '#3a2418', 4); for (let i = -2; i < 3; i++) { P.curve(c, [[x + i * w * 0.17 - w * 0.08, y - w * 0.02], [x + i * w * 0.15, y - w * 0.14], [x + i * w * 0.13 + w * 0.05, y - w * 0.24]], '#f3c67c', w * 0.045); } for (let i = 0; i < 11; i++) { const a = Math.PI * (i / 10); P.el(c, x - Math.cos(a) * w * 0.5, y - w * 0.02 + Math.sin(a) * w * 0.07, w * 0.06, w * 0.045, '#edb866', '#8a5a2c', 2); } P.smoke(c, x - 20, y - w * 0.26, t, 3, 0.4, '#fff4dc', 0.7); P.smoke(c, x + 30, y - w * 0.26, t + 4, 5, 0.35, '#fff4dc', 0.7); };
  SET.pie = pie; SET.fire = fire;
  SET.kitchen = (ctx, cam, t, o = {}) => {
    V(ctx, cam, 0.95, (c) => { P.bake(c, 'kitchen', kitch); fire(c, t); windowAt(c, t, o.window ?? 0); });
    V(ctx, cam, 1, (c) => { if (o.actors) o.actors(c); });
    P.motes(ctx, t, 18, '#ffcf8a', 0.45, 51, 0.6); P.grade(ctx, [[0, '#ffb870'], [1, '#4a2450']], 'soft-light', 0.38);
  };
  // table close-up: the table top is at y 780..1080; stand things on y 900
  SET.table = (ctx, t, o = {}) => {
      P.put(ctx, P.layer('tableblur', -120, -120, 2160, 1320, (x) => { x.save(); x.translate(-300, -120); x.scale(1.2, 1.2); kitch(x); x.restore(); }, { blur: 12 })); P.glow(ctx, 100, 640, 800, '#ff9a4a', 0.4 + 0.04 * Math.sin(t * 9));
      P.bake(ctx, 'table', (x) => { P.poly(x, [[-400, 780], [2320, 780], [2380, 1320], [-460, 1320]], '#9a6642', '#3a2418', 5); const r = P.rng(6); for (let i = 0; i < 90; i++) { x.strokeStyle = P.a(r() < 0.5 ? '#5a3826' : '#c9905f', 0.3); x.lineWidth = 3; const a = -400 + r() * 2700, b = 790 + r() * 300; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 100, b + 6, a + 220 + r() * 120, b - 2); x.stroke(); } P.blob(x, [[360, 850], [500, 800], [960, 790], [1420, 800], [1560, 850], [1500, 960], [960, 1000], [420, 960]], '#f3e6cc', '#3a2418', 4); for (let i = 0; i < 22; i++) { x.fillStyle = 'rgba(181,85,74,0.5)'; x.beginPath(); x.arc(440 + i * 50, 962 - Math.abs(i - 10.5) * 3 + 14, 6, 0, TAU); x.fill(); } });
    if (o.actors) o.actors(ctx);
    P.motes(ctx, t, 18, '#ffcf8a', 0.45, 51, 0.6); P.grade(ctx, [[0, '#ffb870'], [1, '#4a2450']], 'soft-light', 0.38);
  };

  // ---------- the cottage at night ----------
  SET.nightCottage = (ctx, cam, t, o = {}) => {
    const lit = o.lit ?? 1;
    V(ctx, cam, 0.06, (c) => { P.bake(c, 'nightsky', (x) => { P.sky(x, [[0, '#141a40'], [0.5, '#2f3a72'], [0.8, '#6a6a9c'], [1, '#8a7a9c']]); const r = P.rng(3); for (let i = 0; i < 320; i++) { const a = r(); x.fillStyle = `rgba(255,248,225,${0.2 + a * 0.7})`; x.beginPath(); x.arc(-300 + r() * 2500, -150 + r() * 800, 0.8 + a * a * 2, 0, TAU); x.fill(); } }); for (let i = 0; i < 16; i++) { const a = Math.abs(Math.sin(t * 0.9 + i * 2)); P.glow(c, 100 + U.hash(i, 4) * 1750, 30 + U.hash(i, 5) * 440, 16, '#fff6dc', 0.8 * a); } P.glow(c, 1480, 220, 420, '#cfd8ff', 0.5, 'screen'); P.el(c, 1480, 220, 80, 80, P.rad(c, 1470, 210, 10, 84, [[0, '#fffdf0'], [1, '#f2ecd4']])); });
    V(ctx, cam, 0.25, (c) => P.bake(c, 'nightfar', (x) => { P.hill(x, -460, 2380, (z) => 620 + Math.sin(z * 0.003) * 50, 1300, '#3a4678', '#333f6c', 1, { tex: 150 }); const f = (z) => 700 + Math.sin(z * 0.0025 + 2) * 40; P.hill(x, -460, 2380, f, 1300, '#2f3f64', '#28375a', 2, { tex: 150 }); P.treeline(x, -460, 2380, f, ['#1f2c4c', '#2a3c5c', '#3d5470', '#5a7088'], 4, 40, 16, 34); }));
    P.mist(ctx, 760, 70, '#8a9ad0', 0.2, t, 7);
    V(ctx, cam, 0.9, (c) => { P.bake(c, 'nightcot', (x) => { P.meadow(x, -460, 2380, (z) => 800 + Math.sin(z * 0.004) * 8, 1320, ['#1c2f44', '#2a4658', '#46647a'], 2, { n: 3000, h: 24, flowers: ['#8a9ac0', '#b09ac8'] }); P.tree(x, 1500, 860, 1.7, ['#17263c', '#22384e', '#3a5468', '#6a8494'], 12, { trunk: '#2a2438', leaf: 9 }); P.cottage(x, 860, 830, 1.5, { seed: 8, doorX: 6, lit: 0, thatch: '#6a6080', plaster: '#8a8aac', door: '#2f5068', wins: [[-120, -108], [120, -108]] }); x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(34,40,96,0.5)'; x.fillRect(480, 160, 780, 690); x.restore(); P.road(x, [[790, 838], [950, 838], [1010, 900], [1200, 1000], [1400, 1120], [900, 1120], [840, 960], [780, 880]], '#6a6a88', 6, 120); P.bush(x, 1200, 850, 0.9, ['#17263c', '#22384e', '#3a5468', '#6a8494'], 19); P.fence(x, 1260, 2380, 880, 80, '#5a6288', 7); P.fence(x, -460, 520, 880, 80, '#5a6288', 8); }); [[680, 668], [1040, 668]].forEach(([a, b]) => { c.fillStyle = `rgba(255,206,122,${0.95 * lit})`; [-1, 1].forEach((i) => [-1, 1].forEach((j) => c.fillRect(a + i * 22 - 18, b + j * 25 - 21, 36, 42))); P.glow(c, a, b, 250, '#ffb45a', 0.55 * lit); }); P.smoke(c, 1017, 195, t, 4, 0.4, '#c0c8e8', 0.9); });
    V(ctx, cam, 1, (c) => { if (o.actors) o.actors(c); });
    for (let i = 0; i < 22; i++) { const h = (q) => U.hash(i, q, 95), x = h(1) * 1920 + Math.sin(t * 0.5 + h(2) * 9) * 60, y = 720 + h(3) * 320 + Math.sin(t * 0.8 + h(4) * 9) * 30, a = Math.max(0, Math.sin(t * (1 + h(5)) + h(6) * 9)); P.glow(ctx, x, y, 22, '#e8f28a', 0.8 * a); }
    P.fringe(ctx, t, 1130, 100, ['#12203a', '#1c2f4a', '#26405a'], 56, { h: 130 });
  };
})();
