// SCENES 2: orchard, blackberry hedge, stream
(function () {
  const U = globalThis.U, G = globalThis.G, P = globalThis.P, C = globalThis.C, S = globalThis.SCORE, X = globalThis.X; const { T, ev, BEAT } = S; const { clamp, lerp, ease, tween, pulse, keys } = U;
  const V = P.view, TAU = P.TAU, io = ease.inOutQuad, L = X.L;

  // ---------- 5. ORCHARD ----------
  const TX = 1120, TY = 850, TS = 1.75, BK = [830, 872]; // tree foot, basket
  const ORCH = ['#335f38', '#54873f', '#93b34f', '#dcd877'];
  const hang = [[-250, -452], [-170, -410], [-60, -440], [40, -400], [150, -430], [240, -404], [-300, -520], [90, -520], [-120, -560], [210, -540], [-20, -620], [300, -500], [-210, -640], [130, -650]];
  const orchBg = (ctx, cam, t) => {
    X.yardBg(ctx, cam, t);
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
  const appleAt = (i, t) => { const e = ev.apples[i], d = 0.62, k = clamp((t - e.t + d) / d); const x0 = TX + hang[i][0], y0 = TY + hang[i][1]; return [lerp(x0, BK[0] + ((i % 4) - 1.5) * 18, k), lerp(y0, BK[1] - 88, k * k) - Math.sin(k * Math.PI) * 60, k]; };
  X.orchard = (ctx, t, s) => {
    const k = io(s.u);
    const cam = [{ x: lerp(800, 960, k), y: 540, z: 1.02 }, { x: 940, y: lerp(610, 590, k), z: 1.34 }, { x: lerp(640, 650, k), y: 775, z: 2.0 }, { x: lerp(900, 960, k), y: 570, z: 1.06 + 0.04 * k }, { x: 846, y: 690, z: 1.95 + 0.06 * k }][s.n];
    orchBg(ctx, cam, t);
    V(ctx, cam, 1, (c) => {
      const LT = L.noon; const got = ev.apples.filter((e) => t >= e.t).length;
      const walkK = s.n === 0 ? clamp((t - T(26)) / 5.2) : 1; const bx = s.n === 0 ? lerp(60, 900, walkK) : s.n < 3 ? 930 : 690; const wasW = s.n === 0 && walkK < 1;
      let hop = 0; if (s.n === 1) ev.jumps.forEach((q) => { const a = (t - q) / 0.62; if (a > 0 && a < 1) hop = Math.sin(a * Math.PI) * 62; });
      const look = s.n === 4 ? [0.1, -0.2] : [0.4, -0.9];
      if (s.n !== 2 || true) { c.save(); if (s.n >= 1) P.shadow(c, BK[0], BK[1] + 4, 70, 12, 0.35); if (s.n >= 1) { const bmp = ev.apples.reduce((a, e) => a + pulse(t, e.t, 9) * 0.05, 0); c.translate(BK[0], BK[1]); c.scale(1 + bmp, 1 - bmp); P.basket(c, 0, 0, 120, 104, { a: Math.min(7, got) }); } c.restore(); }
      // Arlo
      const bonkA = t - ev.bonk; const ducked = s.n === 4 && bonkA > 0 ? Math.exp(-bonkA * 4) : 0;
      const boyO = s.n === 0 ? { x: bx, y: 900, s: 0.95, walk: wasW ? X.bw(bx, 0.95) : null, basket: { a: 0 }, look: wasW ? [0.4, -0.3] : look, headRot: wasW ? 0 : -0.18, mouth: wasW ? 'smile' : 'o' }
        : s.n === 1 ? { x: bx, y: 900, s: 0.95, basket: null, hop, look, headRot: -0.24, mouth: hop > 5 ? 'o' : t > T(29.4) ? 'sad' : 'smile', brow: t > T(29.4) ? 0.8 : 0.4, handN: t > T(29.5) ? null : [30, -396 - hop * 0.1], handF: t > T(29.5) ? null : [58, -398], crouch: ev.jumps.reduce((a, q) => a + Math.max(0, 1 - Math.abs(t - q + 0.12) / 0.16), 0) * 0.35 }
        : s.n === 2 ? { x: 400, y: 900, s: 0.95, basket: null, look: [0.8, 0.5], mouth: 'flat', headRot: 0.05 }
        : s.n === 3 ? { x: bx, y: 900, s: 0.95, basket: null, look: [0.6, -0.7], headRot: -0.14, mouth: got > 0 ? 'open' : 'o', eyes: got > 3 ? 'happy' : 'wide', handN: got > 0 ? [70, -250 + Math.sin(t * 8) * 10] : null, handF: got > 0 ? [96, -262 - Math.sin(t * 8) * 10] : null }
        : { x: bx, y: 900, s: 0.95, basket: null, look, headRot: ducked * 0.2, headDy: ducked * 14, eyes: bonkA > 0.05 && bonkA < 0.5 ? 'closed' : bonkA > 1.1 ? 'happy' : bonkA < 0 ? 'happy' : 'open', mouth: bonkA > 0 && bonkA < 0.9 ? 'o' : 'open', handN: bonkA > 0.5 ? [20, -300] : null };
      // Biscuit
      let dog;
      if (s.n === 0) { const q = lerp(260, 1180, clamp((t - T(26)) / 5.6)); dog = { x: q, y: 915, s: 0.86, walk: q < 1180 ? X.dw(q, 0.86) : null, headRot: q < 1180 ? 0 : -0.4, look: [0.3, -0.8] }; }
      if (s.n === 1) dog = { x: 560, y: 920, s: 0.86, pose: 'sit', headRot: -0.25 + Math.sin(t * 2) * 0.05 + hop * 0.001, look: [0.4, -0.6], ear: hop / 160 };
      if (s.n === 2) { const a = clamp((t - ev.idea) / 0.3); dog = { x: 640, y: 930, s: 0.95, pose: 'sit', headRot: lerp(-0.3 + Math.sin(t * 2.2) * 0.12, 0, a), ear: a * 0.9, eyes: a > 0.5 ? 'wide' : 'open', look: [0.5, -0.5], mouth: a > 0.5 ? 0.8 : 0.1, wag: a * 2 }; }
      if (s.n === 3) { const run = clamp((t - T(31)) / (ev.bump - T(31))); const q = run < 1 ? lerp(420, 1000, ease.inQuad(run)) : lerp(1000, 950, ease.outCubic(clamp((t - ev.bump) / 0.5))); const sit = t > ev.bump + 0.9; dog = { x: q, y: 925, s: 0.86, walk: run < 1 ? t * 2.6 : null, run: run < 1 ? 1 : 0, pose: sit ? 'sit' : 'stand', ear: run < 1 ? 0.8 : 0.2, headRot: run >= 1 && !sit ? 0.3 * Math.exp(-(t - ev.bump) * 4) : sit ? -0.3 : 0, eyes: run >= 1 && !sit ? 'closed' : 'happy', mouth: 0.6, wag: 1.6 }; }
      if (s.n === 4) dog = { x: 1010, y: 925, s: 0.86, f: -1, pose: 'sit', eyes: 'happy', mouth: 0.8, wag: 1.8, headRot: Math.sin(t * 6) * 0.06 };
      X.boy(c, boyO, LT); X.dog(c, dog, LT);
      if (s.n === 2) { const a = ease.outBack(clamp((t - ev.idea) / 0.35), 2.5), a2 = clamp((t - ev.idea - 1.4) / 0.4); if (a > 0) { c.save(); c.translate(700, 600 - a2 * 20); c.globalAlpha = 1 - a2; c.scale(a, a); P.glow(c, 0, 0, 130, '#ffe08a', 0.6); for (let i = 0; i < 8; i++) { c.strokeStyle = '#fff0b8'; c.lineWidth = 6; c.lineCap = 'round'; const q = i * TAU / 8 + t * 0.4; c.beginPath(); c.moveTo(Math.cos(q) * 52, Math.sin(q) * 52); c.lineTo(Math.cos(q) * 70, Math.sin(q) * 70); c.stroke(); } P.apple(c, 0, 4, 32, Math.sin(t * 5) * 0.1); c.restore(); } }
      for (let i = 0; i < 7; i++) { const [a, b, q] = appleAt(i, t); if (q > 0 && q < 1) P.apple(c, a, b, 25, q * 5 + i); }
      ev.apples.forEach((e, i) => { const a = (t - e.t) / 0.5; if (a > 0 && a < 1) for (let q = 0; q < 6; q++) { const w = (q / 6) * TAU + i; P.el(c, BK[0] + Math.cos(w) * (30 + a * 70), BK[1] - 104 + Math.sin(w) * (10 + a * 46) - 20, 5 * (1 - a), 5 * (1 - a), '#fff0b8'); } });
      // bonk apple
      if (t > ev.bonk - 0.45 && t < ev.bonk + 1.1) { const a = (t - ev.bonk); if (a < 0) P.apple(c, 712, 478 - 400 * -a * (-a / 0.45 + 0.6), 25, a * 4); else { const xx = 712 + a * 190, yy = 478 - Math.sin(clamp(a / 0.9) * Math.PI) * 120 + a * a * 420; if (yy < 900) P.apple(c, xx, yy, 25, a * 7); } if (a > 0 && a < 0.4) for (let q = 0; q < 7; q++) { const w = -Math.PI * (0.1 + 0.8 * q / 6); c.strokeStyle = P.a('#fff0b8', 1 - a / 0.4); c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(712 + Math.cos(w) * (30 + a * 90), 500 + Math.sin(w) * (30 + a * 90)); c.lineTo(712 + Math.cos(w) * (44 + a * 130), 500 + Math.sin(w) * (44 + a * 130)); c.stroke(); } }
      // leaf burst
      const lb = t - ev.bump; if (lb > 0 && lb < 6) for (let i = 0; i < 44; i++) { const h = (q) => U.hash(i, q, 9), fall = lb * (80 + h(1) * 70); const x = TX - 380 + h(2) * 780 + Math.sin(lb * 2 + h(3) * 9) * 40, y = TY - 600 + h(4) * 260 + fall; if (y < 900) { c.save(); c.globalAlpha = clamp((900 - y) / 100); P.leaf(c, x, y, 13, ORCH[1 + (i % 3)], lb * 2 + h(5) * 9); c.restore(); } }
    });
    P.fringe(ctx, t, 1120, 80, ['#3f7040', '#5a8f46', '#86ad52'], 16, { h: 130, flowers: ['#fff1dc', '#f2d06b', '#f4a7b4'] });
    P.rays(ctx, 60, -160, t, { al: 0.1, a0: 0.3, a1: 1.2 }); P.leaves(ctx, t, 7, ['#93b34f', '#dcd877', '#e0a64a'], 4, 0.8); P.motes(ctx, t, 22, '#fff2c4', 0.45, 17); P.grade(ctx, [[0, '#fff0b8'], [1, '#6a8a8a']], 'soft-light', 0.24);
  };

  // ---------- 6. HEDGE ----------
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
  const PK = [[700, 520], [640, 590], [740, 600], [676, 470]];
  X.hedge = (ctx, t, s) => {
    const k = io(s.u); const cam = [{ x: lerp(700, 1250, k), y: 540, z: 1.75 }, { x: lerp(760, 730, k), y: 690, z: 1.34 }, { x: lerp(1330, 1345, k), y: 775, z: lerp(2.2, 2.4, k) }, { x: lerp(1080, 1000, k), y: lerp(715, 640, k), z: lerp(1.5, 1.14, k) }][s.n];
    hedgeBg(ctx, cam, t); const LT = L.gold; const got = ev.picks.filter((q) => t > q + 0.5).length;
    V(ctx, cam, 1, (c) => {
      if (s.n === 0) { [[620, 470, 40], [760, 560, 46], [900, 450, 42], [1010, 590, 50], [1180, 480, 46], [1300, 570, 52], [1420, 470, 44], [540, 590, 36], [1100, 420, 34]].forEach(([a, b, r], i) => { const w = Math.sin(t * 0.9 + i) * 4; c.strokeStyle = '#6b7a44'; c.lineWidth = 6; c.beginPath(); c.moveTo(a + 20, b - r * 3); c.quadraticCurveTo(a - 12, b - r * 2, a + w, b - r); c.stroke(); P.leaf(c, a - r * 0.9 + w, b - r * 1.4, r * 0.8, '#6f984a', 0.5); P.leaf(c, a + r * 1 + w, b - r * 1.3, r * 0.7, '#93b558', 2.5); P.berry(c, a + w, b, r * 0.86, i === 3 ? 0 : 1); }); C.bee(c, 700 + ((t * 70) % 900), 520 + Math.sin(t * 3) * 50, 1.3, t); C.butterfly(c, 1150 + Math.sin(t) * 140, 380 + Math.sin(t * 1.7) * 60, 1.1, t, '#e88a5a', 2); }
      if (s.n === 1) {
        PK.forEach(([a, b], i) => { if (t < ev.picks[i]) P.berry(c, a, b, 21); });
        let hd = [30, -190], carry = false; ev.picks.forEach((q, i) => { const a = t - q; const px = (PK[i][0] - 500) / 0.98, py = (PK[i][1] - 905) / 0.98; if (a > -0.45 && a <= 0) { const e = ease.outCubic((a + 0.45) / 0.45); hd = [lerp(30, px, e), lerp(-190, py, e)]; } else if (a > 0 && a < 0.5) { const e = io(a / 0.5); hd = [lerp(px, 30, e), lerp(py, -190, e)]; carry = true; } });
        hd = [clamp(hd[0], -60, 130), clamp(hd[1], -400, -60)];
        X.boy(c, { x: 540, y: 905, s: 0.98, basket: { a: 4, b: got * 2 }, handN: hd, look: [0.8, -0.2 + Math.sin(t) * 0.2], mouth: 'smile', headRot: -0.03, hold: (z) => carry && P.berry(z, hd[0] + 12, hd[1] - 6, 14), lean: 0.06 }, LT);
        const mn = Math.abs(Math.sin(t * 7)); X.dog(c, { x: 930, y: 915, s: 0.92, f: 1, headRot: 0.1 - mn * 0.06, hy: 8 * mn, hx: 8, mouth: mn * 0.5, eyes: 'happy', spots: clamp((t - T(36)) / 3), nose: P.mix('#3d2723', '#4a2a6a', clamp((t - T(36)) / 3)) }, LT);
        C.butterfly(c, 830 + Math.sin(t * 0.9) * 120, 470 + Math.sin(t * 1.6) * 60, 0.7, t, '#f2b84b', 3);
      }
      if (s.n >= 2) {
        const pk = s.n === 2 ? ease.outCubic(clamp((t - ev.peek + 0.6) / 1.2)) : 1; const mu = Math.abs(Math.sin(t * 10)) * (t > ev.munch ? 1 : 0);
        [[1420, 690, 17], [1466, 716, 15], [1380, 722, 14], [1500, 676, 15]].forEach(([a, b, r], i) => { c.strokeStyle = '#6b7a44'; c.lineWidth = 4; c.beginPath(); c.moveTo(a + 30, b - 70); c.quadraticCurveTo(a, b - 60, a, b - r); c.stroke(); P.leaf(c, a + 22, b - 46, 20, '#6f984a', 0.6 + i); P.berry(c, a + Math.sin(t + i) * 2, b, r); });
        C.put(c, 'hedgehog', { x: lerp(1470, 1330, pk), y: 838, s: 0.95, f: -1, t, berry: 1, munch: mu, eyes: s.n === 3 && t > T(41.3) ? 'happy' : mu > 0 && t % 2 < 1 ? 'happy' : 'open', blink: P.blink(t, 4) }, LT);
        P.bush(c, 1530, 850, 0.9, BR, 63, { leaf: 11, n: 3 });
      }
      if (s.n === 3) {
        const st = clamp((t - ev.leave - 0.4) / 0.8); X.boy(c, { x: 800, y: 905, s: 0.95, crouch: 0.85 - 0.5 * io(st), lean: 0.2 - 0.1 * st, basket: { a: 4, b: 8 }, look: [0.8, 0.3], mouth: 'smile', eyes: st > 0.8 ? 'happy' : 'open', handN: st > 0.2 ? [70 + Math.sin(t * 8) * 8, -210] : [40, -120], handF: [60, -110], headRot: 0.1 - st * 0.12 }, LT);
        X.dog(c, { x: 990 + io(clamp((t - T(40.4)) / 1.5)) * 44, y: 918, s: 0.84, pose: 'stand', hx: 22, hy: 92 - 30 * clamp((t - T(41.6))), headRot: 0.16, spots: 1, nose: '#4a2a6a', eyes: t > T(41.5) ? 'happy' : 'open', look: [0.5, 0.2], wag: 1.3, mouth: 0.1 }, LT);
      }
    });
    V(ctx, cam, 1.3, (c) => P.put(c, P.layer('hedgefg', -300, 760, 2700, 560, (x) => { const r = P.rng(41); for (let i = 0; i < 9; i++) if (i % 4 !== 2) { P.blades(x, -260 + i * 290, 20 + i * 290, 1240, 190, ['#3f7040', '#5a8f46', '#2f5a3c', '#86ad52'], r, 60, 12); for (let q = 0; q < 4; q++) P.flower(x, -200 + i * 290 + r() * 240, 1090 + r() * 40, 18, ['#fff1dc', '#e8a0c0', '#f2d06b'][q % 3]); } }, { blur: 4 })));
    P.rays(ctx, 1980, -160, t, { al: 0.13, a0: 1.95, a1: 2.8, color: '#ffdf9a' }); P.motes(ctx, t, 34, '#ffe9a8', 0.6, 21); P.grade(ctx, [[0, '#ffdf9a'], [1, '#8a6a5a']], 'soft-light', 0.34);
  };

  // ---------- 7. STREAM ----------
  const ST = [[600, 862], [722, 876], [842, 862], [962, 878], [1082, 864]];
  const streamBg = (ctx, cam, t) => {
    X.yardBg(ctx, cam, t);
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
      ST.forEach(([a, b], i) => { c.fillStyle = 'rgba(220,245,245,0.5)'; c.beginPath(); c.ellipse(a, b + 12, 62 + Math.sin(t * 3 + i) * 4, 15, 0, 0, TAU); c.fill(); const dip = ev.hops[i] ? pulse(t, ev.hops[i].t, 6) * 6 : 0; P.put(c, P.layer('stone' + i, a - 80, b - 40, 160, 90, (x) => { P.el(x, a, b + 6, 56, 24, '#6f6a68', '#4a4240', 3.5); P.el(x, a, b - 2, 54, 20, '#a9a196', null); P.el(x, a - 8, b - 6, 36, 11, '#cfc7b8', null); const r = P.rng(i + 4); for (let q = 0; q < 14; q++) { x.fillStyle = P.a('#6f984a', 0.7); P.dab(x, a - 44 + r() * 30, b - 4 + r() * 14, 7, 0, 0.5); } }), 0, dip); });
    });
  };
  const plumFlow = (i, t) => { const a = t - T(45.6) - i * 0.9; return [1120 - 40 * i + Math.sin(t * 1.3 + i * 2) * 16 - a * 9, 905 + a * 5 + i * 9, clamp(a / 0.4)]; };
  const drop = (c, x, y, r, al = 0.9) => { c.fillStyle = `rgba(225,246,250,${al})`; c.beginPath(); c.ellipse(x, y, r, r * 1.25, 0, 0, TAU); c.fill(); };
  const splash = (c, x, y, a, sc = 1, seed = 1) => { if (a < 0 || a > 1.3) return; for (let i = 0; i < 46; i++) { const h = (q) => U.hash(seed, i, q), vx = (h(1) - 0.5) * 560 * sc, vy = -(260 + h(2) * 460) * sc, px = x + vx * a, py = y + vy * a + 640 * a * a; if (py < y + 20) drop(c, px, py, (3 + h(3) * 8) * sc, 0.9 * (1 - a / 1.3)); } for (let q = 0; q < 3; q++) { const rr = (a - q * 0.12) * 330 * sc; if (rr > 0) { c.strokeStyle = `rgba(235,250,250,${0.7 * (1 - a / 1.3)})`; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y, rr, rr * 0.24, 0, 0, TAU); c.stroke(); } } };
  X.stream = (ctx, t, s) => {
    const k = io(s.u); const cam = [{ x: lerp(860, 930, k), y: 590, z: 1.08 + 0.08 * k }, { x: lerp(1040, 1010, k), y: lerp(760, 790, k), z: 1.6 }, { x: lerp(1120, 1020, k), y: 680, z: 1.18 }, { x: lerp(960, 1080, k), y: 790, z: 1.45 }, { x: 1400, y: 730, z: 1.5 + 0.05 * k }][s.n];
    streamBg(ctx, cam, t); const LT = L.noon;
    V(ctx, cam, 1, (c) => {
      const gotN = ev.plums.filter((q) => t > q).length; const SC = 0.84;
      // plums bobbing downstream
      if (s.n === 1 || s.n === 2 || s.n === 3) for (let i = 0; i < 4; i++) { const [a, b, q] = plumFlow(i, t); if (q <= 0) continue; if (i < 3 && t > ev.plums[i]) continue; if (i === 3 && t > ev.plums[2]) continue; const bob = Math.sin(t * 3 + i) * 4; c.globalAlpha = q; c.strokeStyle = 'rgba(235,250,250,0.6)'; c.lineWidth = 3; c.beginPath(); c.ellipse(a, b + 14, 34 + Math.sin(t * 4 + i) * 4, 8, 0, 0, TAU); c.stroke(); P.plum(c, a, b + bob, 24, Math.sin(t * 2 + i) * 0.3); c.fillStyle = 'rgba(84,160,180,0.55)'; c.fillRect(a - 26, b + 12 + bob * 0.4, 52, 16); c.globalAlpha = 1; }
      // Arlo
      let bo;
      if (s.n === 0) {
        const pts = [[430, 850], ...ST, [1290, 850]], tm = [ev.hops[0].t - 1.2, ...ev.hops.map((h) => h.t), ev.hops[4].t + 1.2]; let x = 0, y = 0, hop = 0, w = null;
        if (t < tm[0]) { const q = clamp((t - T(43)) / (tm[0] - T(43) - 0.3)); x = lerp(60, 430, q); y = lerp(880, 850, q); w = q < 1 ? X.bw(x, SC) : null; }
        else { let i = 0; while (i < tm.length - 2 && t >= tm[i + 1]) i++; const d = 0.5, a = clamp((t - (tm[i + 1] - d)) / d); x = lerp(pts[i][0], pts[i + 1][0], io(a)); y = lerp(pts[i][1], pts[i + 1][1], a); hop = a > 0 && a < 1 ? Math.sin(a * Math.PI) * 64 : 0; }
        const wob = Math.max(0, 1 - Math.abs(t - ev.wobble - 0.5) / 0.9) * Math.sin(t * 16); bo = { x, y, s: SC, walk: w, hop, basket: { a: 4, b: 8 }, lean: wob * 0.2, headRot: wob * 0.15, handN: w === null ? [-70 - wob * 14, -240 + wob * 50] : null, handF: w === null ? [100 + wob * 14, -240 - wob * 50] : null, eyes: Math.abs(wob) > 0.2 ? 'wide' : 'open', mouth: Math.abs(wob) > 0.2 ? 'o' : 'smile', look: [0.5, 0.6] };
      } else if (s.n === 1) bo = { x: 1420, y: 850, s: SC, f: -1, basket: { a: 4, b: 8 }, look: [0.6, 0.6], mouth: 'o', eyes: 'wide', brow: 1, handN: [80, -170], crouch: 0.15 };
      else if (s.n === 2) bo = { x: 1380, y: 850, s: SC, f: -1, basket: { a: 4, b: 8 }, look: [0.6, 0.4], mouth: t > ev.splash ? 'open' : 'o', eyes: t > ev.splash ? 'closed' : 'wide', brow: 1, handN: t > ev.splash - 0.1 ? [60, -300] : null, handF: t > ev.splash - 0.1 ? [84, -280] : null };
      else if (s.n === 3) bo = { x: 1400, y: 850, s: SC, f: -1, basket: { a: 4, b: 8, p: gotN }, look: [0.6, 0.6], mouth: 'open', eyes: 'happy', handN: [70, -240 + Math.sin(t * 9) * 16], handF: [96, -240 - Math.sin(t * 9) * 16] };
      else { const shk = t > ev.shake && t < ev.shakeEnd + 0.4; bo = { x: 1250, y: 872, s: 0.9, basket: { a: 4, b: 8, p: 4 }, look: [0.6, 0.1], eyes: shk ? 'closed' : 'happy', mouth: shk ? 'grin' : 'open', handN: shk ? [66, -290] : null, handF: shk ? [86, -262] : null, lean: shk ? -0.12 : 0 }; }
      // Biscuit
      const LE = [1300, 850], LA = [1010, 935];
      if (s.n === 0) { const x = t < T(45.2) ? lerp(-60, 330, clamp((t - T(43)) / 4)) : 330; X.dog(c, { x, y: 872, s: 0.76, walk: x < 330 && x > -60 ? X.dw(x, 0.76) : null, look: [0.6, 0], wag: 1.2, headRot: Math.sin(t * 2) * 0.06 }, LT); }
      if (s.n === 1) X.dog(c, { x: 1262, y: 868, s: 0.76, f: -1, look: [0.6, 0.4], ear: 0.6, headRot: 0.1, mouth: 0.1, wag: 1.5 }, LT);
      X.boy(c, bo, LT);
      if (s.n === 2) { const a = (t - ev.leap) / (ev.splash - ev.leap); if (a < 0) { const cr = clamp((t - ev.leap + 0.8) / 0.6); X.dog(c, { x: LE[0] + 120 * (1 - cr) + 40, y: 872, s: 0.8, f: -1, walk: cr < 1 ? X.dw(-cr * 120, 0.8) : null, ear: 0.4, mouth: 0.3, wag: 2, headRot: 0.1 }, LT); } else if (a < 1) X.dog(c, { x: lerp(LE[0], LA[0], a), y: lerp(LE[1], LA[1], a * a), s: 0.8, f: -1, hop: Math.sin(a * Math.PI) * 190, stretch: 1, ear: 1.1, mouth: 0.9, eyes: 'happy', noShadow: true }, LT); splash(c, LA[0], LA[1], t - ev.splash, 1.25, 3); }
      if (s.n === 2 || s.n === 3) { const q = t - ev.splash - 0.35; if (q > 0) { const tx = keys(t, [[ev.splash, 1010], [ev.plums[0], plumFlow(0, ev.plums[0])[0] - 80, io], [ev.plums[1], plumFlow(1, ev.plums[1])[0] - 80, io], [ev.plums[2], plumFlow(2, ev.plums[2])[0] - 80, io], [T(50.5), 1160, io]]); const ty = keys(t, [[ev.splash, 940], [ev.plums[0], plumFlow(0, ev.plums[0])[1] + 10, io], [ev.plums[1], plumFlow(1, ev.plums[1])[1] + 10, io], [ev.plums[2], plumFlow(2, ev.plums[2])[1] + 10, io], [T(50.5), 876, io]]); const bob = Math.sin(t * 5) * 5; c.save(); c.beginPath(); c.rect(tx - 400, ty - 500, 800, 506 + bob * 0.3); c.clip(); X.dog(c, { x: tx - 70, y: ty + 92 + bob, s: 0.86, noShadow: true, eyes: gotN > 0 ? 'happy' : 'open', look: [0.5, 0.3], mouth: 0.4, ear: 0.2, wag: 1.4, hold: gotN > 0 ? (z) => { P.plum(z, 0, 4, 18, 0.3); if (gotN > 1) P.plum(z, -22, 8, 17, -0.2); if (gotN > 2) P.plum(z, 16, 14, 16, 0.5); } : null }, LT); c.restore(); for (let i = 0; i < 4; i++) { const rr = ((t * 0.8 + i * 0.25) % 1); c.strokeStyle = `rgba(235,250,250,${0.6 * (1 - rr)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(tx - 40, ty + 4, 60 + rr * 130, 10 + rr * 24, 0, 0, TAU); c.stroke(); } ev.plums.forEach((e, i) => splash(c, tx + 20, ty, (t - e) * 1.2, 0.35, i + 9)); } }
      if (s.n === 4) {
        const shk = t > ev.shake && t < ev.shakeEnd ? 1 : 0, sh = shk * Math.sin(t * 38); X.dog(c, { x: 1500, y: 892, s: 0.92, f: -1, rot: sh * 0.06, headRot: sh * 0.3, ear: shk ? 0.5 + sh * 0.8 : 0.1, eyes: shk ? 'closed' : 'happy', mouth: shk ? 0.2 : 0.7, wag: shk ? 0 : 1.5, look: [0.4, -0.2] }, LT);
        if (t > ev.shake && t < ev.shakeEnd + 0.8) for (let i = 0; i < 120; i++) { const h = (q) => U.hash(i, q, 77), t0 = ev.shake + h(1) * (ev.shakeEnd - ev.shake), a = t - t0; if (a < 0 || a > 0.8) continue; const w = h(2) * TAU, v = 240 + h(3) * 460; drop(c, 1490 + Math.cos(w) * v * a, 790 + Math.sin(w) * v * a * 0.8 + 340 * a * a, 3 + h(4) * 6, 1 - a / 0.8); }
        const rb = clamp((t - ev.shake - 0.2) / 0.5) * clamp((ev.shakeEnd + 0.6 - t) / 0.6); if (rb > 0) { c.save(); c.globalCompositeOperation = 'screen'; ['#ff8a7a', '#ffc46a', '#fff08a', '#9ae6a0', '#8ac8ff', '#c0a0ff'].forEach((q, i) => { c.strokeStyle = P.a(q, 0.22 * rb); c.lineWidth = 12; c.beginPath(); c.arc(1490, 840, 250 - i * 12, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }); c.restore(); }
      }
    });
    P.fringe(ctx, t, 1130, 60, ['#3f7040', '#5a8f46', '#86ad52'], 26, { h: 150, x0: -80, x1: 420 }); P.fringe(ctx, t, 1130, 60, ['#3f7040', '#5a8f46', '#86ad52'], 27, { h: 150, x0: 1500, x1: 2000, flowers: ['#b88ad0', '#fff1dc'] });
    P.rays(ctx, 60, -160, t, { al: 0.09, a0: 0.3, a1: 1.2 }); P.motes(ctx, t, 20, '#fff6d8', 0.4, 23); P.grade(ctx, [[0, '#fff0c8'], [1, '#5a8a9a']], 'soft-light', 0.22);
  };
})();
