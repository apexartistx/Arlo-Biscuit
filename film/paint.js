// PAINT: storybook painting kit. Static scenery is painted once into cached canvases, characters are lit live.
(function () {
  const U = globalThis.U, G = globalThis.G;
  const { clamp, lerp } = U;
  const P = {}; const TAU = Math.PI * 2;
  P.TAU = TAU;
  P.hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  P.mix = (a, b, k) => { const A = P.hex(a), B = P.hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  P.a = (h, al) => { const c = P.hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${al})`; };
  P.dark = (h, k) => P.mix(h, '#2a1a24', k);
  P.lite = (h, k) => P.mix(h, '#fff4d8', k);
  P.rng = (s) => U.mulberry32(s);
  P.grad = (ctx, x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  P.rad = (ctx, x, y, r0, r, stops) => { const g = ctx.createRadialGradient(x, y, r0, x, y, r); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  P.glow = (ctx, x, y, r, color, al, mode = 'lighter') => { if (al <= 0) return; ctx.save(); ctx.globalCompositeOperation = mode; ctx.fillStyle = P.rad(ctx, x, y, 0, r, [[0, P.a(color, al)], [0.4, P.a(color, al * 0.42)], [1, P.a(color, 0)]]); ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); };
  // smooth closed/open path through points (Catmull-Rom)
  P.path = (ctx, p, closed = true, k = 1) => {
    const n = p.length; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const at = (j) => (closed ? p[(j + n) % n] : p[clamp(j, 0, n - 1)]);
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      ctx.bezierCurveTo(b[0] + ((c[0] - a[0]) / 6) * k, b[1] + ((c[1] - a[1]) / 6) * k, c[0] - ((d[0] - b[0]) / 6) * k, c[1] - ((d[1] - b[1]) / 6) * k, c[0], c[1]);
    }
    if (closed) ctx.closePath();
  };
  P.blob = (ctx, p, fill, stroke, lw = 3, k = 1) => { P.path(ctx, p, true, k); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); } };
  P.el = (ctx, x, y, rx, ry, fill, stroke, lw = 3, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
  P.poly = (ctx, p, fill, stroke, lw = 3) => { ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); } };
  P.curve = (ctx, p, color, lw) => { P.path(ctx, p, false); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };

  // ---------- cached layers (LRU) ----------
  const cache = new Map();
  P.layer = (key, x, y, w, h, draw, { blur = 0, res = 1 } = {}) => {
    const s = Math.min(1, (G.scale || 1)) * res, k = key + '|' + s;
    let e = cache.get(k);
    if (e) { cache.delete(k); cache.set(k, e); return e; }
    let c = G.makeCanvas(Math.ceil(w * s), Math.ceil(h * s)); const cx = c.getContext('2d');
    cx.setTransform(s, 0, 0, s, -x * s, -y * s); draw(cx);
    if (blur) { const c2 = G.makeCanvas(c.width, c.height), x2 = c2.getContext('2d'); x2.filter = `blur(${blur * s}px)`; x2.drawImage(c, 0, 0); c = c2; }
    e = { c, x, y, w, h }; cache.set(k, e);
    while (cache.size > 46) cache.delete(cache.keys().next().value);
    return e;
  };
  P.put = (ctx, e, dx = 0, dy = 0) => ctx.drawImage(e.c, e.x + dx, e.y + dy, e.w, e.h);
  P.bake = (ctx, key, draw, o = {}) => P.put(ctx, P.layer(key, o.x ?? -460, o.y ?? -220, o.w ?? 2840, o.h ?? 1520, draw, o));

  // ---------- camera ----------
  P.view = (ctx, cam, d, fn, zd = 0.35 + 0.65 * Math.min(1, d)) => {
    const z = Math.pow(cam.z || 1, d > 1 ? d : zd);
    ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960 - ((cam.x ?? 960) - 960) * d, -540 - ((cam.y ?? 540) - 540) * Math.min(d, 1.6)); fn(ctx); ctx.restore();
  };

  // ---------- live-lit characters ----------
  let scr = null;
  P.lit = (ctx, box, draw, L = {}) => {
    const cv = ctx.canvas; if (!scr || scr.width !== cv.width || scr.height !== cv.height) scr = G.makeCanvas(cv.width, cv.height);
    const sx = scr.getContext('2d'), m = ctx.getTransform();
    const [x, y, w, h] = box;
    const cs = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
    const X0 = Math.max(0, Math.floor(Math.min(...cs.map((q) => q[0])))), X1 = Math.min(cv.width, Math.ceil(Math.max(...cs.map((q) => q[0]))));
    const Y0 = Math.max(0, Math.floor(Math.min(...cs.map((q) => q[1])))), Y1 = Math.min(cv.height, Math.ceil(Math.max(...cs.map((q) => q[1]))));
    if (X1 <= X0 || Y1 <= Y0) return;
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalAlpha = 1; sx.globalCompositeOperation = 'source-over'; sx.clearRect(X0, Y0, X1 - X0, Y1 - Y0);
    sx.setTransform(m); sx.save(); draw(sx); sx.restore();
    sx.setTransform(1, 0, 0, 1, 0, 0);
    const { shade = '#8a6fa8', sa = 0.34, light = '#ffe9b8', la = 0.34, dir = 1, tint = null, ta = 0 } = L;
    const gx0 = dir > 0 ? X1 : X0, gx1 = dir > 0 ? X0 : X1;
    const dx = (gx1 - gx0) * 0.75, dy = (Y1 - Y0) * 0.95;
    sx.globalCompositeOperation = 'source-atop';
    const g = sx.createLinearGradient(gx0, Y0, gx0 + dx, Y0 + dy);
    g.addColorStop(0, P.a(light, la)); g.addColorStop(0.45, P.a(light, 0)); g.addColorStop(0.5, P.a(shade, 0)); g.addColorStop(1, P.a(shade, sa));
    sx.fillStyle = g; sx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    if (tint && ta) { sx.fillStyle = P.a(tint, ta); sx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
    sx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(scr, X0, Y0, X1 - X0, Y1 - Y0, X0, Y0, X1 - X0, Y1 - Y0); ctx.restore();
  };
  P.shadow = (ctx, x, y, rx, ry, al = 0.3, color = '#2b2440') => { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.fillStyle = P.rad(ctx, 0, 0, 0, rx, [[0, P.a(color, al)], [0.55, P.a(color, al * 0.7)], [1, P.a(color, 0)]]); ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore(); };

  // ---------- painterly vegetation ----------
  P.dab = (ctx, x, y, r, rot, asp = 0.5) => { ctx.beginPath(); ctx.ellipse(x, y, r, r * asp, rot, 0, TAU); ctx.fill(); };
  P.clump = (ctx, x, y, rx, ry, pal, rnd, { leaf = 9, n = 1, dir = -1 } = {}) => {
    const N = Math.round(((rx * ry) / (leaf * leaf)) * 1.5 * n);
    ctx.fillStyle = pal[0]; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.86, ry * 0.86, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < N; i++) { const a = rnd() * TAU, q = Math.sqrt(rnd()) * 1.02; ctx.fillStyle = rnd() < 0.7 ? pal[0] : P.mix(pal[0], pal[1], 0.4); P.dab(ctx, x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, leaf * (0.7 + rnd() * 0.6), rnd() * TAU); }
    const pass = (col, cx, cy, sc, cnt, lf) => { for (let i = 0; i < cnt; i++) { const a = rnd() * TAU, q = Math.pow(rnd(), 0.65) * sc; ctx.fillStyle = P.mix(col, pal[1], rnd() * 0.35); ctx.globalAlpha = 0.75 + rnd() * 0.25; P.dab(ctx, cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, lf * (0.6 + rnd() * 0.6), rnd() * TAU); } ctx.globalAlpha = 1; };
    pass(pal[1], x + dir * rx * 0.08, y - ry * 0.1, 0.88, Math.round(N * 0.8), leaf);
    pass(pal[2], x + dir * rx * 0.2, y - ry * 0.26, 0.64, Math.round(N * 0.5), leaf * 0.9);
    pass(pal[3], x + dir * rx * 0.3, y - ry * 0.4, 0.42, Math.round(N * 0.2), leaf * 0.75);
  };
  P.branch = (ctx, x0, y0, x1, y1, w0, w1, col, rnd, bend = 0.12) => {
    const n = 10, L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, b = (rnd() - 0.5) * 2 * bend * L, l = [], r = [];
    for (let i = 0; i <= n; i++) { const k = i / n, o = Math.sin(k * Math.PI) * b, w = (lerp(w0, w1, Math.pow(k, 0.8)) / 2) * (0.94 + rnd() * 0.12); const px = lerp(x0, x1, k) + nx * o, py = lerp(y0, y1, k) + ny * o; l.push([px + nx * w, py + ny * w]); r.unshift([px - nx * w, py - ny * w]); }
    P.blob(ctx, [...l, ...r], col, null, 0, 0.9);
  };
  P.trunk = (ctx, x, y, h, w, col, rnd, lean = 0) => {
    const tx = x + lean, dk = P.dark(col, 0.35), lt = P.lite(col, 0.28);
    const pts = [[x - w * 1.0, y + 8], [x - w * 0.55, y - h * 0.12], [x - w * 0.42 + lean * 0.4, y - h * 0.5], [tx - w * 0.34, y - h], [tx + w * 0.34, y - h], [x + w * 0.42 + lean * 0.4, y - h * 0.5], [x + w * 0.56, y - h * 0.12], [x + w * 1.05, y + 8], [x, y + 14]];
    P.blob(ctx, pts, col);
    ctx.save(); P.path(ctx, pts); ctx.clip();
    for (let i = 0; i < 46; i++) { const k = rnd(), px = x + lean * (1 - k) + (rnd() - 0.5) * w * 1.1; const yy = y - h * (1 - k); ctx.strokeStyle = P.a(px > x + lean * 0.5 ? dk : rnd() < 0.5 ? lt : dk, 0.35); ctx.lineWidth = 1.5 + rnd() * 3; ctx.beginPath(); ctx.moveTo(px, yy); ctx.quadraticCurveTo(px + (rnd() - 0.5) * 9, yy + 22, px + (rnd() - 0.5) * 7, yy + 34 + rnd() * 40); ctx.stroke(); }
    ctx.fillStyle = P.grad(ctx, x - w, 0, x + w, 0, [[0, P.a(lt, 0.2)], [0.45, P.a(dk, 0)], [1, P.a(dk, 0.75)]]); ctx.fillRect(x - w * 2, y - h - 20, w * 4, h + 60); ctx.restore();
  };
  P.GREEN = ['#2f5a3c', '#4c8046', '#86ad52', '#cfd877'];
  P.AUT = ['#7a3d25', '#b9602c', '#e09a3e', '#f6cf6e'];
  P.OLIVE = ['#4a5a30', '#71803a', '#a5a94c', '#dccf74'];
  P.tree = (ctx, x, y, s, pal, seed, { trunk = '#6f4b37', h = 260, w = 34, spread = 1, leaf = 10, clumps = 9, lean = 0 } = {}) => {
    const r = P.rng(seed); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    P.trunk(ctx, 0, 0, h, w, trunk, r, lean);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.42 + (r() - 0.5) * 0.2; P.branch(ctx, lean, -h + 14, lean + Math.cos(a) * 150 * spread, -h + Math.sin(a) * 130, w * 0.5, 6, P.dark(trunk, 0.12), r); }
    const c = []; for (let i = 0; i < clumps; i++) { const a = (i / clumps) * TAU + r() * 0.5, q = i % 3 === 0 ? 0.28 : 0.85; c.push([lean + Math.cos(a) * 140 * spread * q, -h - 110 + Math.sin(a) * 96 * q, 74 + r() * 44]); }
    c.sort((a, b) => b[1] - a[1]);
    c.forEach(([cx, cy, cr]) => P.clump(ctx, cx, cy, cr * 1.15, cr * 0.92, pal, r, { leaf }));
    ctx.restore(); return c;
  };
  P.bush = (ctx, x, y, s, pal, seed, { leaf = 8, n = 4, w = 110 } = {}) => { const r = P.rng(seed); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) - 0.5 : 0; P.clump(ctx, k * w * 1.4, -38 - (1 - Math.abs(k) * 2) * 30 + r() * 8, 62 + r() * 18, 52 + r() * 12, pal, r, { leaf }); } ctx.restore(); };
  P.cypress = (ctx, x, y, s, pal, seed) => { const r = P.rng(seed); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 6; i++) { const k = i / 5; P.clump(ctx, 0, -40 - k * 190, lerp(46, 14, k), 46, pal, r, { leaf: 7 }); } ctx.restore(); };
  P.blades = (ctx, x0, x1, yf, hgt, cols, rnd, n, w = 3) => { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, rnd()), y = typeof yf === 'function' ? yf(x, rnd) : yf, h = hgt * (0.5 + rnd() * 0.7), b = (rnd() - 0.5) * h * 0.8; ctx.fillStyle = cols[Math.floor(rnd() * cols.length)]; ctx.beginPath(); ctx.moveTo(x - w * 0.5, y); ctx.quadraticCurveTo(x - w * 0.2 + b * 0.2, y - h * 0.6, x + b, y - h); ctx.quadraticCurveTo(x + w * 0.5 + b * 0.2, y - h * 0.55, x + w * 0.5, y); ctx.fill(); } };
  // a meadow from top(x) down: gradient + perspective strokes
  P.meadow = (ctx, x0, x1, top, bot, pal, seed, { n = 2600, flowers = null, h = 26 } = {}) => {
    const r = P.rng(seed); const T = typeof top === 'function' ? top : () => top;
    ctx.beginPath(); ctx.moveTo(x0, bot); for (let x = x0; x <= x1 + 20; x += 20) ctx.lineTo(x, T(x)); ctx.lineTo(x1 + 20, bot); ctx.closePath();
    let mn = Infinity; for (let x = x0; x <= x1; x += 40) mn = Math.min(mn, T(x));
    ctx.fillStyle = P.grad(ctx, 0, mn, 0, bot, [[0, pal[2]], [0.35, pal[1]], [1, pal[0]]]); ctx.fill();
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, r()), k = i / n, t0 = T(x), y = lerp(t0 + 3, bot, Math.pow(k, 1.15)), kk = (y - t0) / Math.max(1, bot - t0);
      const hh = h * (0.25 + kk * 1.2) * (0.6 + r() * 0.7); const base = P.mix(P.mix(pal[2], pal[1], clamp(kk * 1.8)), pal[0], clamp(kk * 1.4 - 0.4));
      ctx.fillStyle = P.a(r() < 0.5 ? P.lite(base, 0.1 + r() * 0.16) : P.dark(base, 0.08 + r() * 0.16), 0.75);
      const b = (r() - 0.4) * hh * 0.9, w = 2 + kk * 4; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x + b * 0.2, y - hh * 0.6, x + b, y - hh); ctx.quadraticCurveTo(x + w + b * 0.2, y - hh * 0.5, x + w, y); ctx.fill();
      if (flowers && r() < 0.05) { ctx.fillStyle = flowers[Math.floor(r() * flowers.length)]; const fr = 2.2 + kk * 4.5; for (let q = 0; q < 5; q++) { ctx.beginPath(); ctx.arc(x + Math.cos(q * 1.257) * fr, y - hh * 0.8 + Math.sin(q * 1.257) * fr * 0.8, fr * 0.72, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f7d774'; ctx.beginPath(); ctx.arc(x, y - hh * 0.8, fr * 0.5, 0, TAU); ctx.fill(); }
    }
  };
  P.hill = (ctx, x0, x1, f, bot, c0, c1, seed, { tex = 500, fields = false } = {}) => {
    const r = P.rng(seed); ctx.save(); ctx.beginPath(); ctx.moveTo(x0, bot); let mn = 1e9; for (let x = x0; x <= x1 + 20; x += 16) { ctx.lineTo(x, f(x)); mn = Math.min(mn, f(x)); } ctx.lineTo(x1 + 20, bot); ctx.closePath(); ctx.fillStyle = P.grad(ctx, 0, mn, 0, bot, [[0, c0], [1, c1]]); ctx.fill(); ctx.clip();
    if (fields) for (let i = 0; i < 12; i++) { const x = lerp(x0, x1, r()), y = f(x) + 40 + r() * 200, w = 120 + r() * 200; ctx.save(); ctx.translate(x, y); ctx.rotate((r() - 0.5) * 0.3); ctx.scale(1, 0.32); ctx.fillStyle = P.a(r() < 0.5 ? P.lite(c0, 0.3) : P.mix(c0, '#d9b85c', 0.45), 0.5); ctx.beginPath(); ctx.ellipse(0, 0, w, w * 0.5, 0, 0, TAU); ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = P.a(P.dark(c0, 0.3), 0.22); ctx.lineWidth = 3; for (let q = -5; q < 6; q++) { ctx.beginPath(); ctx.moveTo(-w, q * w * 0.09); ctx.quadraticCurveTo(0, q * w * 0.09 + 14, w, q * w * 0.09); ctx.stroke(); } ctx.restore(); ctx.restore(); }
    for (let i = 0; i < tex; i++) { const x = lerp(x0, x1, r()), y = f(x) + Math.pow(r(), 1.3) * (bot - f(x)); ctx.fillStyle = P.a(r() < 0.5 ? P.lite(c0, 0.25) : P.dark(c1, 0.2), 0.16); P.dab(ctx, x, y, 12 + r() * 30, 0, 0.22); }
    ctx.restore();
  };
  P.treeline = (ctx, x0, x1, f, pal, seed, n, s0 = 18, s1 = 34) => { const r = P.rng(seed), a = []; for (let i = 0; i < n; i++) a.push(lerp(x0, x1, (i + r()) / n)); a.forEach((x) => { const s = lerp(s0, s1, r()); P.clump(ctx, x, f(x) - s * 0.5, s, s * (0.9 + r() * 0.5), pal, r, { leaf: Math.max(3, s * 0.17) }); }); };

  // ---------- sky, light, air ----------
  P.sky = (ctx, stops) => { ctx.fillStyle = P.grad(ctx, 0, 0, 0, 1080, stops); ctx.fillRect(-600, -400, 3120, 1900); };
  P.cloud = (ctx, x, y, s, top, bottom, seed, al = 0.9) => {
    const r = P.rng(seed), n = 34; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { const k = (i / (n - 1)) * 2 - 1, env = Math.pow(1 - k * k, 0.6); const px = k * 210 + (r() - 0.5) * 30, pr = 26 + env * 46 * (0.6 + r() * 0.6), py = -env * 58 * r() + (pass ? -10 : 12); const col = pass ? top : bottom; ctx.fillStyle = P.rad(ctx, px, py, 0, pr, [[0, P.a(col, al * 0.6)], [0.6, P.a(col, al * 0.34)], [1, P.a(col, 0)]]); ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2); }
    ctx.restore();
  };
  P.rays = (ctx, x, y, t, { n = 7, len = 1700, color = '#ffe9b0', al = 0.1, a0 = 0.35, a1 = 1.2 } = {}) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + 0.5) / n) + Math.sin(t * 0.21 + i * 1.7) * 0.02, w = 0.035 + 0.03 * U.hash(i, 5); const q = al * (0.55 + 0.45 * Math.sin(t * 0.5 + i * 2.1)); ctx.fillStyle = P.rad(ctx, x, y, 60, len, [[0, P.a(color, q)], [1, P.a(color, 0)]]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len); ctx.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len); ctx.fill(); } ctx.restore(); };
  P.motes = (ctx, t, n, color, al, seed = 1, sp = 1) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const h = (k) => U.hash(seed, i, k), x = ((h(1) * 2100 + t * 14 * sp * (h(2) + 0.3) + Math.sin(t * 0.6 + h(3) * 9) * 30) % 2100) - 90, y = (((h(4) * 1180 - t * 9 * sp * (h(5) + 0.2)) % 1180) + 1180) % 1180 - 50 + Math.sin(t * 0.8 + h(6) * 9) * 18, r = 2 + h(7) * 4; const q = al * (0.4 + 0.6 * Math.sin(t * (0.7 + h(8)) + h(9) * 9) ** 2); ctx.fillStyle = P.rad(ctx, x, y, 0, r * 3, [[0, P.a(color, q)], [0.35, P.a(color, q * 0.4)], [1, P.a(color, 0)]]); ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); } ctx.restore(); };
  P.leaf = (ctx, x, y, s, col, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.85, s, 0); ctx.quadraticCurveTo(0, s * 0.85, -s, 0); ctx.fill(); ctx.strokeStyle = P.a('#3a2a20', 0.28); ctx.lineWidth = s * 0.09; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s * 0.8, 0); ctx.stroke(); ctx.restore(); };
  P.leaves = (ctx, t, n, cols, seed = 3, al = 1) => { for (let i = 0; i < n; i++) { const h = (k) => U.hash(seed, i, k), v = 46 + h(1) * 50; const y = ((h(2) * 1250 + t * v) % 1250) - 80, x = ((h(3) * 2300 + t * (24 + h(4) * 30)) % 2300) - 150 + Math.sin(t * 1.3 + h(5) * 9) * 44, s = 7 + h(6) * 8; ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.7 + h(7) * 9) * 1.4 + h(8) * 6); ctx.scale(1, 0.35 + 0.6 * Math.abs(Math.cos(t * 2 + h(9) * 9))); P.leaf(ctx, 0, 0, s, cols[i % cols.length]); ctx.restore(); } };
  P.flower = (ctx, x, y, r, col) => { ctx.fillStyle = col; for (let q = 0; q < 6; q++) { ctx.beginPath(); ctx.ellipse(x + Math.cos(q * 1.047) * r * 0.8, y + Math.sin(q * 1.047) * r * 0.65, r * 0.62, r * 0.5, q * 1.047, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f4c64f'; ctx.beginPath(); ctx.arc(x, y, r * 0.48, 0, TAU); ctx.fill(); };
  // animated grass/flower fringe
  P.fringe = (ctx, t, y, n, cols, seed, { h = 70, x0 = -60, x1 = 1980, flowers = null } = {}) => { for (let i = 0; i < n; i++) { const a = (k) => U.hash(seed, i, k), x = lerp(x0, x1, (i + a(1)) / n), hh = h * (0.5 + a(2) * 0.8), b = Math.sin(t * 1.1 + x * 0.006 + a(3) * 1.5) * hh * 0.14 + (a(4) - 0.5) * hh * 0.7, w = 4 + a(5) * 5; ctx.fillStyle = cols[Math.floor(a(6) * cols.length)]; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x + b * 0.15, y - hh * 0.6, x + b, y - hh); ctx.quadraticCurveTo(x + w + b * 0.2, y - hh * 0.5, x + w, y); ctx.fill(); if (flowers && a(7) < 0.22) P.flower(ctx, x + b, y - hh, 6 + a(8) * 7, flowers[Math.floor(a(9) * flowers.length)]); } };
  P.smoke = (ctx, x, y, t, seed = 1, al = 0.4, col = '#ffffff', s = 1) => { for (let i = 0; i < 10; i++) { const k = (t * 0.09 + i / 10 + U.hash(seed, i) * 0.04) % 1, px = x + (Math.sin(k * 5 + seed + t * 0.3) * 18 + k * 60) * s, py = y - k * 190 * s, r = (10 + k * 44) * s, q = al * Math.sin(Math.PI * Math.pow(k, 0.6)); ctx.fillStyle = P.rad(ctx, px, py, 0, r, [[0, P.a(col, q * 0.5)], [1, P.a(col, 0)]]); ctx.fillRect(px - r, py - r, r * 2, r * 2); } };
  P.mist = (ctx, y, h, color, al, t, seed = 0) => { for (let i = 0; i < 6; i++) { const x = ((U.hash(seed, i) * 2600 + t * (6 + i * 2)) % 2700) - 400, rx = 520 + U.hash(seed, i, 2) * 300; ctx.save(); ctx.translate(x, y + (U.hash(seed, i, 3) - 0.5) * h * 0.4); ctx.scale(1, h / rx); ctx.fillStyle = P.rad(ctx, 0, 0, 0, rx, [[0, P.a(color, al)], [1, P.a(color, 0)]]); ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore(); } };
  P.grade = (ctx, stops, mode = 'soft-light', al = 1) => { const k = G.scale || 1; ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalCompositeOperation = mode; ctx.globalAlpha *= al; ctx.fillStyle = P.grad(ctx, 0, 0, 0, 1080, stops); ctx.fillRect(0, 0, 1920, 1080); ctx.restore(); };

  // ---------- buildings ----------
  P.cottage = (ctx, x, y, s, o = {}) => {
    const { w = 420, wall = 190, roof = 190, plaster = '#f1dfc0', thatch = '#b98a4b', door = '#5d8a86', seed = 1, lit = 0, chimney = 1, flip = false, ivy = true, wins = [[-110, -105], [112, -105]], doorX = 0, beams = true, sign = null, stone = true } = o;
    const r = P.rng(seed), ink = '#4a3328'; ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
    const hw = w / 2;
    if (chimney) { const cx = hw * 0.5; P.poly(ctx, [[cx - 26, -wall - roof * 0.45], [cx - 24, -wall - roof - 46], [cx + 26, -wall - roof - 48], [cx + 28, -wall - roof * 0.3]], '#b08a74', ink, 3); for (let i = 0; i < 22; i++) { ctx.fillStyle = P.a(r() < 0.5 ? '#8c6757' : '#d0ab92', 0.6); ctx.fillRect(cx - 22 + r() * 34, -wall - roof - 40 + r() * 110, 12, 8); } ctx.fillStyle = '#7d5c4c'; ctx.fillRect(cx - 31, -wall - roof - 56, 62, 14); }
    ctx.save(); P.poly(ctx, [[-hw, 6], [-hw + 4, -wall - 6], [hw - 4, -wall - 6], [hw, 6]], plaster, ink, 3.5); ctx.clip();
    for (let i = 0; i < 260; i++) { ctx.fillStyle = P.a(r() < 0.5 ? P.dark(plaster, 0.2) : '#fff7e4', 0.14); P.dab(ctx, (r() - 0.5) * w, -r() * wall, 8 + r() * 26, r() * 3, 0.4); }
    if (stone) for (let i = 0; i < 90; i++) { const yy = -r() * 46, xx = (r() - 0.5) * w; ctx.fillStyle = P.mix('#a6978a', '#d2c3ae', r()); ctx.strokeStyle = P.a('#5a4a42', 0.5); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(xx, yy, 13 + r() * 10, 8 + r() * 5, (r() - 0.5) * 0.4, 0, TAU); ctx.fill(); ctx.stroke(); }
    if (beams) { ctx.strokeStyle = '#7b5640'; ctx.lineWidth = 13; [[-hw + 8, 0, -hw + 8, -wall], [hw - 8, 0, hw - 8, -wall], [-hw, -wall + 4, hw, -wall + 4], [-hw + 10, -20, -hw + 66, -wall], [hw - 10, -20, hw - 66, -wall]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }); }
    ctx.fillStyle = P.grad(ctx, 0, -wall, 0, -wall + 70, [[0, 'rgba(60,35,50,0.5)'], [1, 'rgba(60,35,50,0)']]); ctx.fillRect(-hw, -wall, w, 70); ctx.restore();
    if (doorX !== null) { const dx = doorX; ctx.beginPath(); ctx.moveTo(dx - 42, 6); ctx.lineTo(dx - 42, -92); ctx.quadraticCurveTo(dx - 42, -134, dx, -136); ctx.quadraticCurveTo(dx + 42, -134, dx + 42, -92); ctx.lineTo(dx + 42, 6); ctx.closePath(); ctx.fillStyle = door; ctx.fill(); ctx.strokeStyle = '#6b4a38'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = P.a(P.dark(door, 0.5), 0.7); ctx.lineWidth = 2.5; [-20, 0, 20].forEach((q) => { ctx.beginPath(); ctx.moveTo(dx + q, 2); ctx.lineTo(dx + q, -124); ctx.stroke(); }); P.el(ctx, dx + 27, -58, 5, 5, '#e9c46a', ink, 2); ctx.fillStyle = '#b9a48e'; ctx.fillRect(dx - 58, 0, 116, 12); }
    wins.forEach(([wx, wy]) => {
      const g = lit ? P.grad(ctx, 0, wy - 34, 0, wy + 34, [[0, '#ffe7a0'], [1, '#ffb55a']]) : P.grad(ctx, 0, wy - 34, 0, wy + 34, [[0, '#8fb3bd'], [1, '#5f8291']]); if (lit) P.glow(ctx, wx, wy, 120, '#ffc56b', 0.5 * lit);
      ctx.beginPath(); ctx.roundRect(wx - 32, wy - 36, 64, 72, 10); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#f8eedb'; ctx.lineWidth = 8; ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(wx, wy - 34); ctx.lineTo(wx, wy + 34); ctx.moveTo(wx - 30, wy); ctx.lineTo(wx + 30, wy); ctx.stroke(); ctx.strokeStyle = P.a(ink, 0.6); ctx.lineWidth = 2; ctx.strokeRect(wx - 37, wy - 41, 74, 82);
      [-1, 1].forEach((q) => { ctx.fillStyle = P.dark(door, 0.1); ctx.strokeStyle = ink; ctx.beginPath(); ctx.rect(wx + q * 54 - 14, wy - 40, 28, 80); ctx.fill(); ctx.stroke(); });
      ctx.fillStyle = '#8a5d3f'; ctx.fillRect(wx - 44, wy + 40, 88, 16); const fr = P.rng(seed * 7 + Math.round(wx)); P.blades(ctx, wx - 42, wx + 42, wy + 42, 22, ['#4c8046', '#6fa352'], fr, 34, 4); for (let i = 0; i < 12; i++) P.flower(ctx, wx - 40 + fr() * 80, wy + 34 - fr() * 18, 5 + fr() * 3, ['#e4635a', '#f4a7b4', '#fff1dc', '#c86fa8'][i % 4]);
    });
    const rp = [[-hw - 46, -wall + 22], [-hw - 24, -wall - 26], [-hw * 0.62, -wall - roof * 0.82], [-hw * 0.42, -wall - roof], [0, -wall - roof - 8], [hw * 0.42, -wall - roof], [hw * 0.62, -wall - roof * 0.82], [hw + 24, -wall - 26], [hw + 46, -wall + 22], [hw * 0.5, -wall + 10], [0, -wall + 14], [-hw * 0.5, -wall + 10]];
    ctx.save(); P.blob(ctx, rp, thatch, ink, 4, 0.7); ctx.clip();
    for (let i = 0; i < 1500; i++) { const px = (r() - 0.5) * (w + 110), py = -wall + 30 - r() * (roof + 50), sl = (px / hw) * 0.45; ctx.strokeStyle = P.a(r() < 0.5 ? P.dark(thatch, 0.25 + r() * 0.2) : P.lite(thatch, 0.15 + r() * 0.35), 0.5); ctx.lineWidth = 1.4 + r() * 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + sl * 26, py + 22 + r() * 14); ctx.stroke(); }
    for (let k = 1; k < 4; k++) { ctx.strokeStyle = P.a(P.dark(thatch, 0.5), 0.35); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-hw - 60, -wall - (roof * k) / 4 + 30); ctx.quadraticCurveTo(0, -wall - (roof * k) / 4 + 8, hw + 60, -wall - (roof * k) / 4 + 30); ctx.stroke(); }
    ctx.fillStyle = P.grad(ctx, -hw, -wall - roof, hw, -wall, [[0, 'rgba(255,240,190,0.35)'], [0.5, 'rgba(255,240,190,0)'], [1, 'rgba(60,30,60,0.3)']]); ctx.fillRect(-w, -wall - roof - 40, w * 2, roof + 90); ctx.restore();
    if (ivy) { const v = P.rng(seed + 77); for (let i = 0; i < 9; i++) P.clump(ctx, -hw + 14 + v() * 34, -16 - i * 24, 22 + v() * 10, 20, ['#2f5a3c', '#4c8046', '#79a24e', '#b7c96a'], v, { leaf: 6 }); }
    if (sign) sign(ctx);
    ctx.restore();
  };
  P.fence = (ctx, x0, x1, y, h, col, seed) => { const r = P.rng(seed), ink = P.dark(col, 0.55); [0.42, 0.8].forEach((k) => { P.poly(ctx, [[x0, y - h * k - 6], [x1, y - h * k - 4], [x1, y - h * k + 8], [x0, y - h * k + 8]], P.dark(col, 0.12), ink, 2.5); }); for (let x = x0; x <= x1; x += 44) { const q = (r() - 0.5) * 8, hh = h * (0.94 + r() * 0.12); P.poly(ctx, [[x - 12, y + 6], [x - 12 + q, y - hh + 12], [x + q, y - hh - 4], [x + 12 + q, y - hh + 12], [x + 12, y + 6]], P.mix(col, '#ffffff', r() * 0.15), ink, 2.5); } };
  P.wallStone = (ctx, x0, x1, y, h, seed, cols = ['#a89c8f', '#c6b8a4']) => { const r = P.rng(seed); const R = h > 200 ? Math.round(h / 44) : 4; for (let row = 0; row < R; row++) for (let x = x0 + (row % 2) * 24; x < x1; x += 46 + r() * 16) { const yy = y - ((row + 0.5) * h) / R; P.el(ctx, x, yy + (r() - 0.5) * 5, 27 + r() * 6, h / (R * 1.8) + r() * 3, P.mix(cols[0], cols[1], r()), P.a('#4a3f3a', 0.6), 2.5, (r() - 0.5) * 0.2); ctx.fillStyle = 'rgba(255,248,225,0.2)'; P.dab(ctx, x - 6, yy - 5, 13, 0, 0.4); } };
  P.road = (ctx, pts, fill, seed, n = 120) => { P.blob(ctx, pts, fill, null); const r = P.rng(seed); ctx.save(); P.path(ctx, pts); ctx.clip(); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; pts.forEach((q) => { a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]); }); for (let i = 0; i < n; i++) { ctx.fillStyle = P.a(r() < 0.5 ? P.lite(fill, 0.35) : P.dark(fill, 0.22), 0.28); P.dab(ctx, lerp(a, b, r()), lerp(c, d, r()), 8 + r() * 34, 0, 0.24); } ctx.restore(); };

  // ---------- fruit ----------
  const INK = '#4a2a22';
  P.apple = (ctx, x, y, r, rot = 0, col = '#d8432f') => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(r, r); P.blob(ctx, [[0, -0.72], [0.5, -0.92], [0.98, -0.4], [0.86, 0.4], [0.42, 0.95], [0, 0.84], [-0.42, 0.95], [-0.86, 0.4], [-0.98, -0.4], [-0.5, -0.92]], P.rad(ctx, -0.35, -0.4, 0.05, 1.7, [[0, P.lite(col, 0.5)], [0.35, col], [1, P.dark(col, 0.45)]]), INK, 0.1); P.el(ctx, -0.42, -0.38, 0.2, 0.3, 'rgba(255,255,255,0.45)', null, 0, 0.5); ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 0.16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -0.7); ctx.quadraticCurveTo(0.02, -1.1, 0.2, -1.3); ctx.stroke(); P.leaf(ctx, 0.5, -1.12, 0.4, '#6fa352', -0.35); ctx.restore(); };
  P.plum = (ctx, x, y, r, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(r, r); P.blob(ctx, [[0, -0.9], [0.62, -0.72], [0.86, 0], [0.6, 0.78], [0, 1], [-0.6, 0.78], [-0.86, 0], [-0.62, -0.72]], P.rad(ctx, -0.3, -0.35, 0.05, 1.6, [[0, '#b58bd0'], [0.4, '#74408f'], [1, '#3b1f55']]), '#2c1840', 0.1); ctx.strokeStyle = 'rgba(44,24,64,0.5)'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(0.05, -0.85); ctx.quadraticCurveTo(0.4, 0, 0.05, 0.9); ctx.stroke(); P.el(ctx, -0.4, -0.35, 0.16, 0.3, 'rgba(255,255,255,0.4)', null, 0, 0.3); ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 0.14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -0.85); ctx.lineTo(0.1, -1.25); ctx.stroke(); ctx.restore(); };
  P.berry = (ctx, x, y, r, ripe = 1) => { const c = ripe > 0.5 ? ['#7a4f9a', '#3a2352', '#1f1230'] : ['#f0a090', '#c8453b', '#7c2430']; [[0, 0.62], [-0.42, 0.42], [0.42, 0.42], [-0.62, 0], [0, 0.1], [0.62, 0], [-0.4, -0.42], [0.4, -0.42], [0, -0.5]].forEach(([a, b]) => { P.el(ctx, x + a * r, y + b * r, r * 0.42, r * 0.42, P.rad(ctx, x + a * r - r * 0.12, y + b * r - r * 0.14, 0, r * 0.46, [[0, c[0]], [0.5, c[1]], [1, c[2]]])); P.el(ctx, x + a * r - r * 0.13, y + b * r - r * 0.15, r * 0.09, r * 0.09, 'rgba(255,255,255,0.65)'); }); [-0.5, 0, 0.5].forEach((q) => P.leaf(ctx, x + q * r * 0.7, y - r * 0.86, r * 0.3, '#6b9a4c', q + (Math.PI / 2) * (q === 0 ? 1 : 0.4))); };
  P.pear = (ctx, x, y, r, rot = 0, glow = 0) => { if (glow) P.glow(ctx, x, y, r * 4.2, '#ffd873', glow); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(r, r); P.blob(ctx, [[0, -1.15], [0.34, -0.98], [0.46, -0.45], [0.88, 0.15], [0.84, 0.75], [0.4, 1.1], [0, 1.06], [-0.4, 1.1], [-0.84, 0.75], [-0.88, 0.15], [-0.46, -0.45], [-0.34, -0.98]], P.rad(ctx, -0.3, 0.05, 0.05, 1.8, [[0, '#fff3b0'], [0.35, '#f3c548'], [1, '#b9742a']]), '#6b3f1c', 0.1); P.el(ctx, -0.4, 0.1, 0.16, 0.36, 'rgba(255,255,255,0.5)', null, 0, 0.25); ctx.fillStyle = 'rgba(150,90,30,0.35)'; for (let i = 0; i < 9; i++) P.dab(ctx, (U.hash(i, 3) - 0.3) * 1, (U.hash(i, 4) - 0.2) * 1.1, 0.045, 0, 1); ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 0.15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -1.1); ctx.quadraticCurveTo(0.02, -1.4, 0.2, -1.6); ctx.stroke(); P.leaf(ctx, 0.48, -1.42, 0.38, '#7fa850', -0.35); ctx.restore(); };
  // wicker basket: x,y = bottom centre; f = {a,b,p,r} how many of each fruit show above the rim
  P.basket = (ctx, x, y, w, h, f = {}, o = {}) => {
    const ink = '#5a3a24'; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    if (o.handle) { ctx.strokeStyle = ink; ctx.lineWidth = w * 0.1; ctx.beginPath(); ctx.ellipse(0, -h * 0.9, w * 0.44, h * 1.0, 0, Math.PI, TAU); ctx.stroke(); ctx.strokeStyle = '#b98a52'; ctx.lineWidth = w * 0.065; ctx.stroke(); }
    P.el(ctx, 0, -h, w * 0.5, w * 0.13, '#4e3222', ink, 2.5);
    const put = []; const na = f.a || 0, nb = f.b || 0, np = f.p || 0;
    for (let i = 0; i < na; i++) put.push(['a', ((i % 4) - 1.5) * w * 0.2 + (i > 3 ? w * 0.1 : 0), -h - w * 0.05 - (i > 3 ? w * 0.15 : 0)]);
    for (let i = 0; i < nb; i++) put.push(['b', ((i % 5) - 2) * w * 0.14 + (i > 4 ? w * 0.07 : 0), -h - w * 0.15 - (i > 4 ? w * 0.11 : 0)]);
    for (let i = 0; i < np; i++) put.push(['p', ((i % 4) - 1.5) * w * 0.19, -h - w * 0.26 - (i > 3 ? w * 0.1 : 0)]);
    put.forEach(([k, a, b]) => (k === 'a' ? P.apple(ctx, a, b, w * 0.125, a * 0.02) : k === 'b' ? P.berry(ctx, a, b, w * 0.085) : P.plum(ctx, a, b, w * 0.1, a * 0.02)));
    if (f.r) P.pear(ctx, 0, -h - w * 0.4, w * 0.14, 0.1);
    const bd = [[-w * 0.5, -h], [-w * 0.47, -h * 0.5], [-w * 0.38, -2], [0, w * 0.06], [w * 0.38, -2], [w * 0.47, -h * 0.5], [w * 0.5, -h], [w * 0.25, -h + w * 0.1], [0, -h + w * 0.125], [-w * 0.25, -h + w * 0.1]];
    ctx.save(); P.blob(ctx, bd, '#b9854c', ink, 3, 0.8); ctx.clip();
    const rows = 6, cols = 11; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const px = lerp(-w * 0.52, w * 0.52, (i + 0.5 * (j % 2)) / (cols - 1)), py = lerp(-h + w * 0.12, 0, (j + 0.3) / rows); ctx.fillStyle = (i + j) % 2 ? '#d3a264' : '#a87440'; ctx.strokeStyle = P.a(ink, 0.45); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(px, py, w * 0.055, h * 0.085, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = P.grad(ctx, -w * 0.5, 0, w * 0.5, 0, [[0, 'rgba(255,235,180,0.25)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(50,20,30,0.35)']]); ctx.fillRect(-w, -h - 20, w * 2, h + 40); ctx.restore();
    ctx.lineCap = 'round'; ctx.strokeStyle = ink; ctx.lineWidth = w * 0.1; ctx.beginPath(); ctx.ellipse(0, -h, w * 0.5, w * 0.13, 0, 0, Math.PI); ctx.stroke(); ctx.strokeStyle = '#d8aa6c'; ctx.lineWidth = w * 0.065; ctx.stroke(); ctx.restore();
  };
  P.blink = (t, seed = 0) => { const k = (t + seed * 1.7) % 3.7; return k < 0.14 ? Math.sin((k / 0.14) * Math.PI) : 0; };
  globalThis.P = P;
})();
