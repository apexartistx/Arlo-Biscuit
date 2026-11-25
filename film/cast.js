// CAST: Arlo, Biscuit, Nana, the baker and the small animals. All original rigs, pure functions of their options.
// Every character faces right at f=1; origin = feet on the ground.
(function () {
  const U = globalThis.U, P = globalThis.P; const { clamp, lerp } = U; const TAU = Math.PI * 2;
  const C = {}; const INK = '#4b2f28';
  const ik = (S, T, a, b, bend) => { let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy); const m = a + b - 0.5; if (d > m) { dx *= m / d; dy *= m / d; d = m; } if (d < Math.abs(a - b) + 1) d = Math.abs(a - b) + 1; const A = Math.atan2(dy, dx), q = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) * bend; return { k: [S[0] + Math.cos(A + q) * a, S[1] + Math.sin(A + q) * a], e: [S[0] + dx, S[1] + dy] }; };
  C.ik = ik;
  const limb = (ctx, pts, w, col, ink = INK, o = 5) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const go = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) { const [a, b, c] = pts; const m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m2 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; ctx.lineTo(m1[0], m1[1]); ctx.quadraticCurveTo(b[0], b[1], m2[0], m2[1]); ctx.lineTo(c[0], c[1]); } else pts.slice(1).forEach((q) => ctx.lineTo(q[0], q[1])); ctx.stroke(); }; if (o) { ctx.strokeStyle = ink; ctx.lineWidth = w + o; go(); } ctx.strokeStyle = col; ctx.lineWidth = w; go(); };
  // gait: foot offset at phase p (0..1), +x forward
  const gait = (p, st, lift) => { p = ((p % 1) + 1) % 1; if (p < 0.5) return [lerp(st, -st, p * 2), 0]; const q = (p - 0.5) * 2, e = q * q * (3 - 2 * q); return [lerp(-st, st, e), -lift * Math.sin(Math.PI * q)]; };
  // ---------- faces ----------
  C.eye = (ctx, x, y, rx, ry, kind, look, blink = 0, col = '#3a2218') => {
    const k = kind === 'closed' ? 1 : blink;
    if (kind === 'happy') { ctx.strokeStyle = col; ctx.lineWidth = rx * 0.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y + ry * 0.35, rx * 1.15, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); return; }
    if (k > 0.75) { ctx.strokeStyle = col; ctx.lineWidth = rx * 0.45; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y - ry * 0.25, rx * 1.15, Math.PI * 0.14, Math.PI * 0.86); ctx.stroke(); return; }
    const sc = kind === 'wide' ? 1.22 : 1, r1 = rx * sc, r2 = ry * sc * (1 - k * 0.8); const lx = x + look[0] * rx * 0.5, ly = y + look[1] * ry * 0.3;
    P.el(ctx, lx, ly, r1, r2, col); P.el(ctx, lx - r1 * 0.3, ly - r2 * 0.38, r1 * 0.36, r2 * 0.32, '#fff'); P.el(ctx, lx + r1 * 0.32, ly + r2 * 0.38, r1 * 0.2, r2 * 0.17, 'rgba(255,255,255,0.65)');
  };
  C.mouth = (ctx, x, y, w, kind, talk = 0) => {
    ctx.strokeStyle = '#6d2f2a'; ctx.lineWidth = Math.max(2, w * 0.13); ctx.lineCap = 'round';
    const op = kind === 'open' ? 1 : kind === 'grin' ? 0.75 : talk;
    if (kind === 'o') { P.el(ctx, x, y + 2, w * 0.26, w * 0.34, '#7c2f33', '#6d2f2a', 2); return; }
    if (op > 0.12) { const h = w * 0.62 * op; ctx.beginPath(); ctx.moveTo(x - w * 0.5, y - 2); ctx.quadraticCurveTo(x, y + 4, x + w * 0.5, y - 3); ctx.quadraticCurveTo(x + w * 0.32, y + h * 1.25, x, y + h * 1.2); ctx.quadraticCurveTo(x - w * 0.36, y + h * 1.2, x - w * 0.5, y - 2); ctx.fillStyle = '#7c2f33'; ctx.fill(); ctx.save(); ctx.clip(); P.el(ctx, x, y + h * 1.15, w * 0.32, h * 0.5, '#e98a86'); ctx.fillStyle = '#fff6ea'; ctx.fillRect(x - w, y - 6, w * 2, 5 + h * 0.16); ctx.restore(); ctx.beginPath(); ctx.moveTo(x - w * 0.5, y - 2); ctx.quadraticCurveTo(x, y + 4, x + w * 0.5, y - 3); ctx.quadraticCurveTo(x + w * 0.32, y + h * 1.25, x, y + h * 1.2); ctx.quadraticCurveTo(x - w * 0.36, y + h * 1.2, x - w * 0.5, y - 2); ctx.stroke(); return; }
    ctx.beginPath(); if (kind === 'flat') { ctx.moveTo(x - w * 0.34, y + 2); ctx.lineTo(x + w * 0.34, y + 1); } else if (kind === 'sad') { ctx.moveTo(x - w * 0.36, y + 5); ctx.quadraticCurveTo(x, y - 4, x + w * 0.36, y + 5); } else { ctx.moveTo(x - w * 0.5, y - 2); ctx.quadraticCurveTo(x, y + w * 0.34, x + w * 0.5, y - 3); } ctx.stroke();
  };

  // ---------- ARLO ----------
  const SK = '#f6cba3', SKD = '#d99a76', HAIR = '#7b4527', HAIRD = '#5a3019', VEST = '#c9603b', SHIRT = '#f7ead0', TRO = '#466a86', BOOT = '#7d4f33', STRAW = '#ebc878';
  C.boyHead = (ctx, o = {}) => {
    const { eyes = 'open', look = [0, 0], blink = 0, mouth = 'smile', talk = 0, hat = true, brow = 0, blush = 0.5, wet = 0 } = o;
    // back hair
    P.blob(ctx, [[-60, -30], [-74, 6], [-66, 40], [-48, 60], [-34, 48], [-20, 20], [0, -40]], HAIRD, INK, 4);
    // ear
    P.el(ctx, -44, 16, 15, 19, SK, INK, 4, -0.15); P.curve(ctx, [[-49, 10], [-41, 15], [-46, 24]], SKD, 3);
    // face
    P.blob(ctx, [[-6, -66], [42, -52], [66, -10], [66, 24], [50, 56], [18, 72], [-16, 64], [-40, 36], [-50, 0], [-40, -44]], SK, INK, 4);
    // blush + freckles
    P.el(ctx, -4, 36, 20, 13, P.rad(ctx, -4, 36, 0, 20, [[0, `rgba(230,105,85,${blush})`], [1, 'rgba(230,105,85,0)']])); P.el(ctx, 56, 33, 12, 12, P.rad(ctx, 56, 33, 0, 13, [[0, `rgba(230,105,85,${blush})`], [1, 'rgba(230,105,85,0)']]));
    ctx.fillStyle = 'rgba(176,98,62,0.6)'; [[-8, 30], [2, 34], [10, 29], [52, 29], [58, 33]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 1.9, 0, TAU); ctx.fill(); });
    // eyes, brows, nose, mouth
    C.eye(ctx, 12, 10, 9, 12.5, eyes, look, blink); C.eye(ctx, 51, 8, 7.4, 12, eyes, look, blink);
    const by = -14 - brow * 7; ctx.strokeStyle = HAIRD; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, by + (brow < 0 ? 5 : 3)); ctx.quadraticCurveTo(12, by + (brow < 0 ? 0 : -6), 24, by + (brow < 0 ? -6 : 0)); ctx.moveTo(43, by + (brow < 0 ? -7 : -1)); ctx.quadraticCurveTo(52, by + (brow < 0 ? -2 : -6), 60, by + (brow < 0 ? 3 : 2)); ctx.stroke();
    P.curve(ctx, [[36, 20], [42, 27], [35, 30]], SKD, 3.6);
    C.mouth(ctx, 32, 44, 30, mouth, talk);
    // fringe
    P.blob(ctx, [[-54, 2], [-58, -34], [-34, -66], [6, -78], [44, -66], [66, -34], [62, -16], [50, -34], [40, -18], [26, -38], [14, -18], [-2, -40], [-14, -14], [-28, -24], [-34, 10], [-44, 14]], HAIR, INK, 4, 0.8);
    P.curve(ctx, [[-40, -24], [-22, -52], [10, -62]], '#a5673c', 4); P.curve(ctx, [[18, -60], [40, -52], [52, -38]], '#a5673c', 3.4);
    if (hat) {
      ctx.save(); ctx.translate(2, -44); ctx.rotate(-0.07);
      P.blob(ctx, [[-56, 2], [-54, -34], [-34, -62], [2, -70], [38, -62], [56, -32], [58, 2]], STRAW, INK, 4, 0.9);
      ctx.save(); P.path(ctx, [[-56, 2], [-54, -34], [-34, -62], [2, -70], [38, -62], [56, -32], [58, 2]]); ctx.clip(); ctx.strokeStyle = 'rgba(150,100,40,0.45)'; ctx.lineWidth = 2.2; for (let i = -6; i < 7; i++) { ctx.beginPath(); ctx.moveTo(i * 13, 10); ctx.quadraticCurveTo(i * 11, -40, i * 5, -76); ctx.stroke(); } for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.ellipse(0, -i * 13, 64, 12, 0, 0, Math.PI); ctx.stroke(); } ctx.fillStyle = '#b5473a'; ctx.beginPath(); ctx.moveTo(-70, -22); ctx.quadraticCurveTo(0, -4, 70, -22); ctx.lineTo(70, 10); ctx.lineTo(-70, 10); ctx.fill(); ctx.restore();
      P.blob(ctx, [[-104, 6], [-60, -8], [0, 4], [62, -10], [106, 0], [98, 16], [50, 22], [0, 24], [-52, 22], [-98, 20]], '#e3bb66', INK, 4, 1);
      ctx.save(); P.path(ctx, [[-104, 6], [-60, -8], [0, 4], [62, -10], [106, 0], [98, 16], [50, 22], [0, 24], [-52, 22], [-98, 20]]); ctx.clip(); ctx.strokeStyle = 'rgba(150,100,40,0.5)'; ctx.lineWidth = 2; for (let i = -11; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i * 8, -10); ctx.lineTo(i * 10, 28); ctx.stroke(); } ctx.fillStyle = 'rgba(110,60,30,0.28)'; ctx.fillRect(-110, 15, 220, 20); ctx.restore();
      P.leaf(ctx, -52, -14, 17, '#6fa352', -0.8); P.leaf(ctx, -62, -4, 13, '#8cbb5c', -2.3);
      ctx.restore();
    } else { P.blob(ctx, [[-50, -40], [-30, -76], [-6, -92], [4, -84], [22, -98], [30, -80], [54, -70], [58, -44], [20, -62], [-20, -56]], HAIR, INK, 4, 0.9); P.curve(ctx, [[-28, -62], [0, -78], [30, -72]], '#a5673c', 4); }
  };
  const hand = (ctx, x, y, r = 13) => P.el(ctx, x, y, r, r * 0.95, SK, INK, 3.6);
  const boot = (ctx, x, y, rot, far) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); P.blob(ctx, [[-17, -40], [15, -40], [16, -22], [34, -16], [40, -2], [34, 2], [-18, 2], [-20, -14]], far ? P.dark(BOOT, 0.22) : BOOT, INK, 3.6, 0.8); ctx.fillStyle = '#4c2f22'; ctx.fillRect(-18, -2, 56, 5); ctx.fillStyle = far ? P.dark('#a8764f', 0.2) : '#a8764f'; ctx.beginPath(); ctx.roundRect(-20, -46, 38, 12, 5); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore(); };
  C.boy = (ctx, o = {}) => {
    const { x = 0, y = 0, s = 1, f = 1, walk = null, stride = 40, crouch = 0, lean = 0, headRot = 0, headDx = 0, headDy = 0, handN = null, handF = null, basket = { a: 0 }, pose = 'stand', hop = 0, t = 0, armSwing = 1 } = o;
    ctx.save(); ctx.translate(x, y - hop); ctx.scale(s * f, s);
    let hip = [0, -112 + crouch * 58], fN = [14, 0, 0], fF = [-12, 0, 0], bob = 0;
    if (walk !== null) { const a = gait(walk, stride, 24), b = gait(walk + 0.5, stride, 24); fN = [a[0] + 4, a[1], a[1] < -2 ? (((walk % 1) + 1) % 1 < 0.75 ? 0.4 : -0.25) : 0]; fF = [b[0] + 4, b[1], b[1] < -2 ? ((((walk + 0.5) % 1) + 1) % 1 < 0.75 ? 0.4 : -0.25) : 0]; bob = -5 + 5 * Math.cos(walk * 2 * TAU); } else if (pose !== 'sit') bob = Math.sin(t * 1.9) * 1.3;
    if (hop > 2) { fN = [16, 6, 0.3]; fF = [-22, 8, 0.7]; }
    if (o.feet) { fN = o.feet[0]; fF = o.feet[1]; }
    if (pose === 'sit') { hip = [-6, -26]; fN = [74, -2, -0.1]; fF = [60, -4, -0.1]; bob = Math.sin(t * 1.6) * 1.2; }
    hip = [hip[0], hip[1] + bob];
    const leg = (F, far) => { const h = [hip[0] + (far ? 8 : -6), hip[1]], an = [F[0] - 2, F[1] - 34]; const K = ik(h, an, 46, 46, -1); limb(ctx, [h, K.k, K.e], 31, far ? P.dark(TRO, 0.25) : TRO); boot(ctx, F[0], F[1], F[2] || 0, far); };
    const ch = [hip[0] + lean * 92, hip[1] - 96]; // neck base
    const shN = [ch[0] - 8, ch[1] + 22], shF = [ch[0] + 20, ch[1] + 22];
    const sw = walk !== null ? Math.sin(walk * TAU) * 30 * armSwing : 0;
    const arm = (S, T, far) => { T = T[1] < -222 && T[0] > -48 && T[0] < 96 ? [96, T[1]] : T; const q = clamp(Math.hypot(T[0] - S[0], T[1] - S[1]) / 2 + 2, 42, 98); const K = ik(S, T, q, q, 1); limb(ctx, [S, K.k, [lerp(K.k[0], K.e[0], 0.72), lerp(K.k[1], K.e[1], 0.72)]], 25, far ? P.dark(SHIRT, 0.16) : SHIRT); limb(ctx, [[lerp(K.k[0], K.e[0], 0.72), lerp(K.k[1], K.e[1], 0.72)], K.e], 15, far ? P.dark(SK, 0.1) : SK, INK, 5); hand(ctx, K.e[0], K.e[1]); };
    const idleN = [shN[0] - 4 - sw, shN[1] + 78 - Math.abs(sw) * 0.2], idleF = [shF[0] + 8 + sw, shF[1] + 76 - Math.abs(sw) * 0.2];
    leg(fF, true);
    arm(shF, handF || (pose === 'sit' ? [shF[0] + 34, shF[1] + 62] : idleF), true);
    // back basket
    if (basket) { ctx.save(); ctx.translate(ch[0] - 50, ch[1] + 86); ctx.rotate(-0.1 + lean * 0.5); P.basket(ctx, 0, 0, 82, 88, basket); ctx.restore(); }
    leg(fN, false);
    // torso
    const bx = (k, dx) => [lerp(hip[0], ch[0], k) + dx, lerp(hip[1], ch[1], k)];
    const body = [bx(-0.06, -33), bx(0.3, -36), bx(0.75, -32), bx(1.02, -18), bx(1.02, 20), bx(0.75, 34), bx(0.3, 38), bx(-0.06, 34), bx(-0.14, 0)];
    P.blob(ctx, body, SHIRT, INK, 4);
    P.blob(ctx, [bx(-0.08, -34), bx(0.3, -37), bx(0.8, -32), bx(1.0, -20), bx(0.98, 4), bx(0.6, 14), bx(0.2, 18), bx(-0.08, 18)], VEST, INK, 3.6, 0.8);
    P.blob(ctx, [bx(-0.06, 27), bx(0.2, 27), bx(0.6, 26), bx(0.94, 20), bx(0.8, 34), bx(0.3, 39), bx(-0.06, 35)], P.dark(VEST, 0.12), INK, 3, 0.8);
    [0.18, 0.42, 0.66].forEach((k) => P.el(ctx, ...bx(k, 11 - k * 4), 3.6, 3.6, '#f0cf8a', INK, 2));
    P.curve(ctx, [bx(0.1, -22), bx(0.16, -8), bx(0.1, 6)], P.dark(VEST, 0.35), 3);
    if (basket) P.curve(ctx, [bx(0.98, -14), bx(0.7, 2), bx(0.35, -8), bx(0.18, -34)], '#8a5a38', 9);
    // neck scarf
    P.blob(ctx, [[ch[0] - 25, ch[1] - 4], [ch[0] + 2, ch[1] - 12], [ch[0] + 30, ch[1] - 4], [ch[0] + 28, ch[1] + 13], [ch[0] + 2, ch[1] + 20], [ch[0] - 24, ch[1] + 12]], '#e2b04a', INK, 3.6);
    const up = handN && handN[1] < -205; if (up) arm(shN, handN, false); // a raised arm goes behind the head
    ctx.save(); ctx.translate(ch[0] + 6 + headDx, ch[1] - 62 + headDy + (walk !== null ? Math.cos(walk * 2 * TAU + 0.6) * 2 : 0)); ctx.rotate(headRot); C.boyHead(ctx, o); ctx.restore();
    if (!up) arm(shN, handN || (pose === 'sit' ? [shN[0] + 46, shN[1] + 66] : idleN), false);
    if (o.hold) o.hold(ctx, handN || idleN);
    ctx.restore();
  };

  // ---------- BISCUIT ----------
  const DG = '#e8b36a', DGD = '#c68a45', DGL = '#fbe8c6', EAR = '#b0683a', BAND = '#2f8f8a';
  C.dogHead = (ctx, o = {}) => {
    const { eyes = 'open', look = [0, 0], blink = 0, mouth = 0.4, ear = 0, tongue = 0, nose = null, hold = null, t = 0, spots = 0 } = o;
    const lip = mouth * 15;
    // far ear
    P.blob(ctx, [[14, -38], [32, -46 - ear * 10], [46, -22 - ear * 16], [44, 6 - ear * 26], [32, 4 - ear * 20], [22, -14]], P.dark(EAR, 0.22), INK, 4);
    // jaw + tongue
    if (mouth > 0.05) { P.blob(ctx, [[14, 24], [44, 26], [70, 18], [66, 26 + lip], [40, 34 + lip], [16, 32]], '#8a3a3a', INK, 3.6); if (tongue || mouth > 0.3) P.blob(ctx, [[40, 24], [62, 22], [64, 30 + lip * 0.9 + tongue * 16], [54, 38 + lip + tongue * 20], [44, 32 + lip + tongue * 12]], '#ee8f90', '#b4545c', 2.4); }
    // skull
    P.blob(ctx, [[-44, -8], [-34, -42], [0, -56], [30, -46], [46, -22], [66, -12], [84, 0], [86, 16], [70, 26], [40, 30], [10, 36], [-24, 32], [-42, 16]], DG, INK, 4);
    // muzzle + cheek + blaze
    ctx.save(); P.path(ctx, [[-44, -8], [-34, -42], [0, -56], [30, -46], [46, -22], [66, -12], [84, 0], [86, 16], [70, 26], [40, 30], [10, 36], [-24, 32], [-42, 16]]); ctx.clip();
    P.blob(ctx, [[42, -24], [72, -12], [94, 4], [90, 34], [30, 40], [14, 26], [28, 2]], DGL); P.blob(ctx, [[18, -60], [34, -56], [44, -26], [34, -10], [24, -26]], DGL); P.blob(ctx, [[-40, 34], [10, 30], [0, 46], [-40, 46]], DGL); ctx.restore();
    if (spots) { ctx.fillStyle = 'rgba(88,40,120,0.75)'; [[50, 18, 7], [66, 22, 6], [74, 10, 5], [40, 24, 5], [58, 6, 4]].forEach(([a, b, c]) => P.dab(ctx, a, b, c * spots, 0.3, 0.8)); }
    // nose
    P.blob(ctx, [[70, -13], [86, -11], [94, -2], [86, 8], [76, 4]], nose || '#3d2723', INK, 3);
    P.el(ctx, 83, -6, 4, 2.4, 'rgba(255,255,255,0.55)', null, 0, 0.3);
    P.curve(ctx, [[84, 9], [78, 20], [60, 25], [44, 22]], INK, 3.4);
    // eyes
    C.eye(ctx, 20, -10, 7.6, 10, eyes, look, blink, '#3a2218'); C.eye(ctx, 47, -14, 5.6, 8.6, eyes, look, blink, '#3a2218');
    ctx.strokeStyle = DGD; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(10, -28 - ear * 4); ctx.quadraticCurveTo(20, -34 - ear * 5, 28, -28); ctx.stroke();
    P.el(ctx, 12, 12, 13, 8, P.rad(ctx, 12, 12, 0, 13, [[0, 'rgba(232,110,80,0.35)'], [1, 'rgba(232,110,80,0)']]));
    // near ear
    P.blob(ctx, [[-12, -46], [-36, -50 - ear * 12], [-58, -24 - ear * 22], [-62, 14 - ear * 40], [-46, 26 - ear * 40], [-28, 10 - ear * 22], [-16, -18]], EAR, INK, 4);
    P.curve(ctx, [[-40, -34 - ear * 12], [-50, -8 - ear * 24], [-48, 10 - ear * 36]], P.lite(EAR, 0.25), 3.4);
    // fluff
    P.blob(ctx, [[-14, -50], [-12, -62], [0, -68], [14, -66], [26, -58], [16, -56], [20, -48], [4, -46]], DG, null); P.curve(ctx, [[-14, -52], [-11, -63], [0, -68], [14, -66], [27, -58], [17, -56]], INK, 3.6); P.curve(ctx, [[-4, -58], [4, -60], [10, -56]], DGD, 3);
    if (hold) { ctx.save(); ctx.translate(74, 26); hold(ctx); ctx.restore(); }
  };
  C.dog = (ctx, o = {}) => {
    const { x = 0, y = 0, s = 1, f = 1, walk = null, run = 0, pose = 'stand', t = 0, wag = 1, hx = 0, hy = 0, headRot = 0, hop = 0, stretch = 0, rot = 0, wet = 0, band = true } = o;
    ctx.save(); ctx.translate(x, y - hop); ctx.scale(s * f, s); if (rot) ctx.rotate(rot);
    const wg = Math.sin(t * 13) * 0.35 * wag;
    const tail = (bx, by, base) => { ctx.save(); ctx.translate(bx, by); ctx.rotate(base + wg); P.blob(ctx, [[8, 8], [-14, -14], [-24, -46], [-8, -76], [14, -82], [6, -66], [10, -52], [16, -34], [16, -10]], DG, INK, 4); P.blob(ctx, [[-14, -62], [-6, -76], [14, -82], [6, -66], [-4, -54]], DGL, null); ctx.restore(); };
    const paw = (px, py, far) => { P.blob(ctx, [[px - 13, py - 15], [px + 8, py - 16], [px + 20, py - 6], [px + 18, py + 1], [px - 13, py + 1]], far ? P.dark(DGL, 0.18) : DGL, INK, 3.4); };
    const leg = (hx0, hy0, fx, fy, far, bend) => { const K = ik([hx0, hy0], [fx, fy - 12], 34, 34, bend); limb(ctx, [[hx0, hy0], K.k, K.e], far ? 24 : 28, far ? P.dark(DG, 0.2) : DG, INK, 6); if (!far) P.el(ctx, hx0, hy0 - 8, 20, 22, DG); paw(K.e[0], K.e[1] + 12, far); };
    const headAt = (ax, ay) => { ctx.save(); ctx.translate(ax + hx, ay + hy); ctx.rotate(headRot); C.dogHead(ctx, o); ctx.restore(); };
    const bandana = (ax, ay, r = 0) => { if (!band) return; ctx.save(); ctx.translate(ax, ay); ctx.rotate(r); P.blob(ctx, [[-38, -12], [0, 2], [34, -8], [36, 6], [20, 16], [10, 42], [-6, 18], [-36, 8]], BAND, INK, 3.6, 0.7); ctx.fillStyle = 'rgba(255,246,220,0.9)'; [[-18, 2], [6, 12], [8, 28], [24, 4]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 3.2, 0, TAU); ctx.fill(); }); ctx.restore(); };
    if (pose === 'sleep') { // curled on the ground
      const br = Math.sin(t * 1.5) * 2.4;
      P.blob(ctx, [[-96, -6], [-92, -50 - br], [-44, -84 - br], [20, -80 - br], [66, -52], [80, -10], [30, 2], [-50, 2]], DG, INK, 4);
      P.curve(ctx, [[-30, -20], [-20, -46], [10, -56], [34, -40]], DGD, 4);
      ctx.save(); ctx.translate(-70, -8); ctx.rotate(1.75); P.blob(ctx, [[8, 8], [-14, -14], [-24, -46], [-8, -76], [14, -82], [10, -52], [16, -10]], DG, INK, 4); ctx.restore();
      paw(58, 0, false); paw(84, 0, false); bandana(44, -34, 0.4); ctx.save(); ctx.translate(70 + hx, -36 + hy + br * 0.5); ctx.rotate(0.22 + headRot); C.dogHead(ctx, { ...o, eyes: o.eyes || 'closed', mouth: 0 }); ctx.restore(); ctx.restore(); return;
    }
    if (pose === 'sit') {
      tail(-52, -18, -0.9);
      leg(34, -78, 44, 0, true, 1);
      P.blob(ctx, [[-66, -4], [-72, -44], [-48, -92], [-8, -132], [34, -134], [52, -100], [50, -58], [36, -20], [10, 0], [-40, 2]], DG, INK, 4);
      P.blob(ctx, [[36, -124], [54, -96], [48, -56], [30, -28], [20, -60], [22, -100]], DGL);
      P.blob(ctx, [[-70, -2], [-66, -44], [-28, -56], [6, -34], [10, -6], [-10, 2], [-50, 2]], DG, INK, 3.6); paw(14, 0, false);
      leg(24, -76, 32, 0, false, 1); bandana(22, -128, 0.05); headAt(34, -172 + Math.sin(t * 2.2) * 1.5); ctx.restore(); return;
    }
    let F = [[52, 0], [-50, 0], [38, 0], [-64, 0]], bob = Math.sin(t * 2.4) * 1.2, pitch = 0; // near-front, near-back, far-front, far-back
    if (walk !== null && !run) { const g = (p) => gait(p, 26, 18); [0, 0.5, 0.5, 0].forEach((ph, i) => { const q = g(walk + ph); F[i] = [F[i][0] + q[0], q[1]]; }); bob = -3 + 3 * Math.cos(walk * 2 * TAU); }
    if (run) { const r = walk || 0; const g = (p) => gait(p, 48, 34); [0, 0.5, 0.12, 0.62].forEach((ph, i) => { const q = g(r + ph); F[i] = [F[i][0] + q[0], q[1]]; }); bob = -10 + 12 * Math.cos(r * TAU); pitch = Math.sin(r * TAU) * 0.09; }
    if (hop > 4 || stretch) { const k = Math.max(stretch, clamp(hop / 60)); F = [[52 + 44 * k, -26 * k], [-50 - 46 * k, -18 * k], [40 + 46 * k, -34 * k], [-62 - 40 * k, -26 * k]]; pitch = -0.1 * k; }
    ctx.translate(0, bob); ctx.rotate(pitch);
    const A = [52, -78], B = [-52, -76];
    tail(-72, -104, -0.35 - run * 0.5);
    leg(A[0] - 12, A[1], F[2][0], F[2][1] - bob, true, 1); leg(B[0] - 8, B[1], F[3][0], F[3][1] - bob, true, -1);
    P.blob(ctx, [[-86, -92], [-74, -122], [-30, -126], [24, -126], [58, -146], [84, -138], [88, -104], [76, -68], [46, -56], [0, -60], [-46, -54], [-78, -62]], DG, INK, 4);
    ctx.save(); P.path(ctx, [[-86, -92], [-74, -122], [-30, -126], [24, -126], [58, -146], [84, -138], [88, -104], [76, -68], [46, -56], [0, -60], [-46, -54], [-78, -62]]); ctx.clip(); P.blob(ctx, [[-70, -52], [0, -66], [52, -76], [74, -130], [96, -130], [90, -50], [0, -40]], DGL); ctx.restore();
    P.blob(ctx, [[64, -118], [84, -112], [86, -92], [80, -96], [78, -78], [70, -90], [62, -80], [62, -100]], DGL, null);
    P.curve(ctx, [[-40, -112], [-22, -118], [-4, -114]], P.lite(DG, 0.4), 4);
    leg(A[0], A[1], F[0][0], F[0][1] - bob, false, 1); leg(B[0], B[1], F[1][0], F[1][1] - bob, false, -1);
    bandana(64, -136, 0.2); headAt(86, -176 + (walk !== null ? Math.sin(walk * 2 * TAU + 1) * 3 : 0)); ctx.restore();
  };

  // ---------- NANA ----------
  C.nana = (ctx, o = {}) => {
    const { x = 0, y = 0, s = 1, f = 1, t = 0, handN = [44, -150], handF = [60, -150], eyes = 'open', blink = 0, mouth = 'smile', talk = 0, headRot = 0, look = [0, 0] } = o; const S = '#f1c29c', ink = INK, b = Math.sin(t * 1.7) * 1.4;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s);
    [[-22, 1], [26, 1]].forEach(([a, c]) => P.blob(ctx, [[a - 16, -14], [a + 10, -16], [a + 28, -4], [a + 24, 2], [a - 16, 2]], '#6b4636', ink, 3.4));
    P.blob(ctx, [[-84, -8], [-76, -90], [-54, -160], [0, -176], [56, -160], [78, -90], [88, -8], [40, 0], [0, -4], [-44, 0]], '#7c6a9c', ink, 4, 0.9);
    [-48, -16, 18, 52].forEach((q) => P.curve(ctx, [[q, -10], [q * 0.86, -80], [q * 0.6, -140]], P.dark('#7c6a9c', 0.25), 3));
    const arm = (S0, T, far) => { const K = ik(S0, T, 48, 46, 1); limb(ctx, [S0, K.k, K.e], 30, far ? P.dark('#b06a72', 0.2) : '#b06a72'); P.el(ctx, K.e[0], K.e[1], 14, 13, S, ink, 3.6); };
    arm([30, -230 + b], handF, true);
    P.blob(ctx, [[-62, -150], [-64, -210], [-44, -254 + b], [0, -266 + b], [46, -254 + b], [64, -206], [60, -150], [0, -140]], '#b06a72', ink, 4);
    P.blob(ctx, [[-40, -164], [-22, -220], [10, -226], [50, -216], [62, -160], [66, -60], [40, -40], [0, -36], [-36, -46]], '#f7efe0', ink, 3.6, 0.8); P.blob(ctx, [[2, -110], [44, -110], [42, -72], [6, -70]], '#efe3cc', P.a(ink, 0.6), 2.6, 0.6);
    P.blob(ctx, [[-58, -226], [-36, -264 + b], [0, -272 + b], [40, -264 + b], [58, -228], [28, -226], [8, -206], [-12, -226]], '#d9a24f', ink, 3.8, 0.9); ctx.strokeStyle = '#b57f34'; ctx.lineWidth = 3; for (let i = -4; i < 5; i++) { ctx.beginPath(); ctx.moveTo(i * 12, -262 + b + Math.abs(i) * 2); ctx.lineTo(i * 12.6, -234 + Math.abs(i) * 1); ctx.stroke(); }
    // head
    ctx.save(); ctx.translate(6, -318 + b); ctx.rotate(headRot);
    P.el(ctx, -24, -72, 30, 27, '#cfc6c4', ink, 4); P.curve(ctx, [[-40, -74], [-24, -62], [-8, -76]], '#a9a0a0', 3);
    P.blob(ctx, [[-64, 0], [-58, -46], [-16, -74], [34, -66], [62, -30], [50, 20], [-40, 34], [-58, 26]], '#cfc6c4', ink, 4);
    P.blob(ctx, [[-6, -44], [36, -42], [58, -10], [58, 22], [44, 50], [14, 62], [-18, 56], [-40, 32], [-46, 2], [-36, -30]], S, ink, 4);
    P.el(ctx, -42, 14, 12, 15, S, ink, 3.6);
    P.blob(ctx, [[-48, 6], [-52, -32], [-22, -60], [20, -62], [50, -46], [62, -14], [44, -30], [10, -40], [-22, -30], [-38, -6]], '#e1d9d6', ink, 3.6, 0.9); P.curve(ctx, [[-34, -28], [-8, -50], [28, -50]], '#bcb2b0', 3);
    [[-4, 30], [50, 28]].forEach(([a, c]) => P.el(ctx, a, c, 17, 12, P.rad(ctx, a, c, 0, 17, [[0, 'rgba(228,104,90,0.5)'], [1, 'rgba(228,104,90,0)']])));
    C.eye(ctx, 10, 8, 6.6, 9, eyes, look, blink); C.eye(ctx, 44, 6, 5.6, 8.6, eyes, look, blink);
    ctx.strokeStyle = '#8a6440'; ctx.lineWidth = 3.4; [[10, 8, 18], [46, 7, 15]].forEach(([a, c, r]) => { ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(a, c, r, 17, 0, 0, TAU); ctx.fill(); ctx.stroke(); }); ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(-40, 8); ctx.stroke();
    ctx.strokeStyle = '#b9aeac'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(10, -23, 20, -18); ctx.moveTo(38, -19); ctx.quadraticCurveTo(46, -23, 53, -18); ctx.stroke();
    P.curve(ctx, [[32, 16], [39, 24], [31, 27]], '#d08e6a', 3.6); C.mouth(ctx, 26, 40, 28, mouth, talk); ctx.restore();
    if (o.behind) o.behind(ctx);
    arm([-34, -232 + b], handN, false);
    if (o.hold) o.hold(ctx, handN);
    ctx.restore();
  };
  // ---------- BAKER ----------
  C.baker = (ctx, o = {}) => { const { x = 0, y = 0, s = 1, f = 1, t = 0, wave = 0, eyes = 'happy' } = o; const S = '#b97a50', ink = INK; ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s);
    P.blob(ctx, [[-70, 0], [-72, -90], [-50, -140], [0, -152], [52, -140], [74, -90], [72, 0]], '#f3ede2', ink, 4); P.blob(ctx, [[-46, 0], [-40, -90], [0, -104], [42, -90], [48, 0]], '#e6dccb', ink, 3, 0.7);
    ctx.save(); ctx.translate(4, -196); P.blob(ctx, [[0, -54], [44, -38], [56, 0], [44, 40], [6, 58], [-34, 46], [-50, 8], [-40, -36]], S, ink, 4); C.eye(ctx, 8, -2, 6, 9, eyes, [0, 0], 0); C.eye(ctx, 40, -3, 5, 8.4, eyes, [0, 0], 0); P.blob(ctx, [[2, 20], [24, 14], [48, 20], [44, 30], [24, 26], [6, 32]], '#4a2c20', ink, 3); P.el(ctx, 28, 12, 9, 8, P.dark(S, 0.1), ink, 3); C.mouth(ctx, 26, 34, 22, 'open'); P.el(ctx, -44, 6, 10, 13, S, ink, 3.6);
    P.blob(ctx, [[-50, -30], [-60, -70], [-34, -104], [6, -112], [46, -100], [64, -68], [52, -32], [0, -42]], '#fbf6ea', ink, 4); P.blob(ctx, [[-52, -26], [0, -40], [54, -28], [54, -44], [0, -56], [-52, -44]], '#eee4d2', ink, 3.4, 0.8); ctx.restore();
    const hx = 88 + Math.sin(t * 8) * 14 * wave, hy = lerp(-70, -214, wave); const K = ik([46, -122], [hx, hy], 54, 54, 1); limb(ctx, [[46, -122], K.k, K.e], 30, '#f3ede2'); P.el(ctx, K.e[0], K.e[1], 15, 15, S, ink, 3.6);
    limb(ctx, [[-46, -118], [-74, -70], [-34, -44]], 30, '#f3ede2'); P.el(ctx, -32, -42, 14, 14, S, ink, 3.6); ctx.restore(); };

  // ---------- small animals ----------
  C.duck = (ctx, o = {}) => { const { x = 0, y = 0, s = 1, f = 1, p = 0, baby = false, quack = 0 } = o; const b = baby ? '#f5d05c' : '#fbf7ee', d = baby ? '#d9a63c' : '#d8cfc2'; const w = Math.sin(p * TAU); ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s); ctx.rotate(w * 0.07);
    [[-4, 0], [10, 0.5]].forEach(([a, ph]) => { const q = gait(p + ph, 9, 8); limb(ctx, [[a, -18], [a + q[0], q[1] - 2]], 4, '#e88a3a', INK, 3); P.blob(ctx, [[a + q[0] - 4, q[1] - 5], [a + q[0] + 12, q[1] - 1], [a + q[0] - 3, q[1] + 2]], '#e88a3a', INK, 2.4); });
    P.blob(ctx, [[-52, -46], [-36, -30], [-10, -14], [22, -18], [38, -38], [34, -62], [14, -62], [-12, -54], [-34, -54]], b, INK, 3.6); P.blob(ctx, [[-32, -44], [-12, -52], [12, -42], [2, -28], [-18, -28]], d, INK, 2.6);
    P.blob(ctx, [[12, -56], [10, -84], [26, -100], [46, -92], [48, -74], [38, -58], [30, -44]], b, INK, 3.6); if (!baby) { ctx.fillStyle = '#7fae9c'; }
    P.blob(ctx, [[44, -86], [64, -82 - quack * 5], [66, -77 - quack * 3], [46, -76]], '#f0a03c', INK, 2.8); if (quack > 0.1) P.blob(ctx, [[45, -77], [62, -74 + quack * 5], [46, -72]], '#d9822e', INK, 2.4); P.el(ctx, 34, -85, 3.2, 4, '#33211b'); P.el(ctx, 33, -86.5, 1.1, 1.3, '#fff'); ctx.restore(); };
  C.hedgehog = (ctx, o = {}) => { const { x = 0, y = 0, s = 1, f = 1, t = 0, eyes = 'open', berry = 0, peek = 1, munch = 0, blink = 0 } = o; ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s); const b = Math.sin(t * 2.4) * 1.2;
    P.blob(ctx, [[-66, -4], [-70, -40], [-48, -78 + b], [-4, -90 + b], [34, -72 + b], [44, -36], [40, 0]], '#6b4a3a', INK, 4);
    for (let i = 0; i < 70; i++) { const a = Math.PI * (1.02 + 0.8 * U.hash(i, 1)), r = 0.35 + 0.72 * Math.sqrt(U.hash(i, 2)); const px = -14 + Math.cos(a) * 56 * r, py = -8 + Math.sin(a) * 78 * r + b; const l = 15 + U.hash(i, 3) * 8; ctx.strokeStyle = ['#8f6a52', '#4e3428', '#c29a74'][i % 3]; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a - 0.35) * l, py + Math.sin(a - 0.35) * l); ctx.stroke(); }
    P.blob(ctx, [[10, -50 + b], [34, -60 + b], [56, -44 + b], [84, -28], [88, -20], [64, -6], [36, 0], [10, -6], [2, -28]], '#f0cfa4', INK, 3.8); P.el(ctx, 20, -56 + b, 10, 11, '#c08d68', INK, 3.2); P.el(ctx, 88, -24, 7.5, 6.5, '#3a241d'); C.eye(ctx, 46, -34, 5.4, 7, eyes, [0.2, 0], blink); P.el(ctx, 36, -20, 10, 7, 'rgba(232,110,80,0.35)'); P.curve(ctx, [[78, -15], [68, -10 + munch * 3], [60, -13]], INK, 3);
    [[20, 0], [-40, 0], [50, 0]].forEach(([a]) => P.el(ctx, a, -2, 11, 6, '#d9ae84', INK, 3)); if (berry) { P.berry(ctx, 92, -10 + munch * 2, 17); P.el(ctx, 76, -8, 9, 7, '#d9ae84', INK, 3); } ctx.restore(); };
  C.bird = (ctx, o = {}) => { const { x = 0, y = 0, s = 1, f = 1, flap = null, t = 0, beak = 0, col = '#4f8fb5', belly = '#f2b77e', carry = null, look = 0, headRot = 0 } = o; ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s);
    if (flap === null) { [[-2], [10]].forEach(([a]) => { ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a, -10); ctx.lineTo(a + 2, 2); ctx.lineTo(a + 10, 3); ctx.stroke(); }); }
    P.blob(ctx, [[-34, -34], [-74, -18], [-82, -26], [-40, -48]], P.dark(col, 0.2), INK, 3.2, 0.6);
    P.blob(ctx, [[-40, -36], [-24, -62], [8, -74], [34, -64], [42, -40], [28, -14], [0, -6], [-26, -14]], col, INK, 3.6); P.blob(ctx, [[10, -50], [40, -44], [28, -14], [0, -7], [-16, -14], [0, -34]], belly);
    ctx.save(); ctx.translate(26, -66); ctx.rotate(headRot); P.blob(ctx, [[-26, 4], [-22, -20], [0, -30], [22, -20], [26, 2], [10, 18], [-14, 18]], col, INK, 3.6); P.blob(ctx, [[8, -8], [24, -4], [22, 10], [8, 16], [-2, 8]], belly); P.blob(ctx, [[22, -8], [42, -3 - beak * 6], [24, 2]], '#e8a23c', INK, 2.8, 0.5); if (beak > 0.05) P.blob(ctx, [[22, 2], [38, 4 + beak * 7], [20, 8]], '#cf8530', INK, 2.6, 0.5); P.el(ctx, 8, -8, 5, 6, '#2b1a16'); P.el(ctx, 6.5, -10.5, 1.8, 2, '#fff'); P.blob(ctx, [[-8, -26], [-16, -40], [-4, -34], [0, -42], [4, -28]], P.dark(col, 0.1), INK, 2.6, 0.7); if (carry) { ctx.save(); ctx.translate(38, 4); carry(ctx); ctx.restore(); } ctx.restore();
    if (flap !== null) { const w = Math.sin(flap * TAU); P.blob(ctx, [[-16, -48], [14, -52], [2, -58 - w * 62], [-36, -66 - w * 76], [-40, -46 - w * 30]], P.dark(col, 0.12), INK, 3.4); } else P.blob(ctx, [[-30, -48], [0, -54], [12, -38], [-8, -22], [-46, -22]], P.dark(col, 0.14), INK, 3);
    ctx.restore(); };
  C.chick = (ctx, o = {}) => { const { x = 0, y = 0, s = 1, open = 0, t = 0, i = 0 } = o; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); P.blob(ctx, [[-24, 10], [-26, -20], [-12, -42], [8, -44], [24, -24], [24, 10]], '#9bb6c4', INK, 3.4); for (let k = -1; k < 2; k++) P.curve(ctx, [[k * 5, -42], [k * 8, -54], [k * 11, -57]], '#7f9cac', 3); if (open > 0.05) P.blob(ctx, [[-15, -24], [0, -34 - open * 10], [15, -24], [10, -15], [0, -9 + open * 4], [-10, -15]], '#f0b23c', INK, 2.8, 0.7), P.blob(ctx, [[-8, -23], [0, -28 - open * 5], [8, -23], [0, -14]], '#d4534c', null, 0, 0.7); else P.blob(ctx, [[-8, -22], [0, -26], [8, -22], [0, -13]], '#f0b23c', INK, 2.6, 0.6); [-15, 15].forEach((q) => P.el(ctx, q, -30, 3.2, open > 0.5 ? 1 : 3.6, '#2b1a16')); ctx.restore(); };
  C.butterfly = (ctx, x, y, s, t, col, seed = 0) => { const fl = Math.abs(Math.sin(t * 9 + seed * 3)); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3 + seed) * 0.4); ctx.scale(s, s); [-1, 1].forEach((q) => { ctx.save(); ctx.scale(q * (0.25 + fl * 0.75), 1); P.blob(ctx, [[0, 0], [10, -22], [30, -24], [28, -4], [8, 4]], col, P.a(INK, 0.8), 2); P.blob(ctx, [[0, 2], [18, 4], [22, 18], [8, 18]], P.lite(col, 0.3), P.a(INK, 0.8), 2); ctx.restore(); }); P.el(ctx, 0, 0, 2.4, 12, '#3a2620'); ctx.restore(); };
  C.bee = (ctx, x, y, s, t) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = 0.6; P.el(ctx, -2, -10, 6, 10 + Math.sin(t * 60) * 2, '#eef6fb', P.a(INK, 0.5), 1.5, -0.4); ctx.globalAlpha = 1; P.el(ctx, 0, 0, 13, 9, '#f2bd45', INK, 2.4); ctx.fillStyle = '#4b2f28'; ctx.fillRect(-4, -8, 4, 16); ctx.fillRect(4, -7, 3, 14); ctx.restore(); };
  C.farBird = (ctx, x, y, s, t, col = '#4a3d55') => { const w = Math.sin(t * 5 + x * 0.01) * 0.6; ctx.strokeStyle = col; ctx.lineWidth = 3 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 18 * s, y - 9 * s * w - 2); ctx.quadraticCurveTo(x - 7 * s, y - 7 * s, x, y); ctx.quadraticCurveTo(x + 7 * s, y - 7 * s, x + 18 * s, y - 9 * s * w - 2); ctx.stroke(); };
  C.gait = gait; C.limb = limb;
  // cast + contact shadow + live light in one call
  C.put = (ctx, who, o, L) => { const s = o.s || 1; if (!o.noShadow) P.shadow(ctx, o.x, o.y + 2, (who === 'dog' ? 120 : who === 'nana' ? 120 : 92) * s * (o.hop ? 1 / (1 + o.hop * 0.006) : 1), 20 * s, o.sh ?? 0.36); const b = { boy: [-190, -440, 380, 470], dog: [-190, -330, 400, 360], nana: [-160, -460, 330, 480], baker: [-150, -340, 330, 360], hedgehog: [-120, -140, 260, 160], bird: [-130, -210, 260, 290], duck: [-90, -130, 190, 150] }[who]; P.lit(ctx, [o.x + (o.f === -1 ? -b[0] - b[2] : b[0]) * s, o.y + b[1] * s - (o.hop || 0), b[2] * s, b[3] * s + (o.hop || 0)], (c) => C[who](c, o), L); };
  globalThis.C = C;
})();
