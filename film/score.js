// THE SCORE: single source of truth for music AND picture. 80 BPM, 4/4, 1 bar = 3 s, 80 bars = 4:00.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const LINES = node ? require('./lines') : globalThis.LINES;
  const { m, makeClock, placeBar, makeChords } = MU;
  const FPS = 24, FORMAT = U.pickFormat('16:9'); const [W, H] = U.formatSize(FORMAT); const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 80, offset: 0 }); const { T, BEAT } = clock; const DURATION = T(80);

  const S = { dawn: [0, T(7)], bed: [T(7), T(11)], yard: [T(11), T(18)], lane: [T(18), T(26)], orchard: [T(26), T(35)], hedge: [T(35), T(43)], stream: [T(43), T(52)], rain: [T(52), T(58)], hill: [T(58), T(67)], sunset: [T(67), T(72)], night: [T(72), DURATION] };

  const CH = { G: { notes: ['G3', 'B3', 'D4', 'A4'], bass: 'G2' }, Em: { notes: ['G3', 'B3', 'D4', 'E4'], bass: 'E2' }, C: { notes: ['G3', 'C4', 'D4', 'E4'], bass: 'C2' }, D: { notes: ['F#3', 'A3', 'D4', 'E4'], bass: 'D2' }, Am: { notes: ['G3', 'A3', 'C4', 'E4'], bass: 'A2' }, Bm: { notes: ['F#3', 'A3', 'B3', 'D4'], bass: 'B2' }, Cm: { notes: ['G3', 'C4', 'Eb4', 'D4'], bass: 'C2' } };
  const prog = [ // one chord per bar
    'G', 'C', 'G', 'C', 'G', 'Em', 'C', /*bed 7*/ 'G', 'Em', 'Am', 'D', /*yard 11*/ 'G', 'Em', 'C', 'D', 'G', 'Em', 'D', /*lane 18*/ 'G', 'Em', 'C', 'D', 'G', 'Em', 'Am', 'G',
    /*orchard 26*/ 'C', 'G', 'Am', 'D', 'C', 'D', 'G', 'Em', 'G', /*hedge 35*/ 'Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'G', /*stream 43*/ 'G', 'C', 'G', 'D', 'Am', 'C', 'G', 'D', 'G',
    /*rain 52*/ 'Em', 'C', 'G', 'D', 'Em', 'C', /*hill 58*/ 'C', 'D', 'G', 'Em', 'C', 'Am', 'G', 'C', 'D', /*sunset 67*/ 'G', 'Em', 'C', 'Am', 'D', /*night 72*/ 'G', 'Em', 'C', 'D', 'G', 'C', 'Am', 'G',
  ];
  const { chords, chordAt } = makeChords(clock, CH, prog.map((n, i) => [i, 0, 4, n]));

  const A = [ // the theme, 8 bars on an 8th grid
    [['D5', 0, 2], ['B4', 2, 1], ['D5', 3, 1], ['G5', 4, 3], ['F#5', 7, 1]],
    [['E5', 0, 3], ['D5', 3, 1], ['B4', 4, 4]],
    [['C5', 0, 2], ['E5', 2, 1], ['G5', 3, 1], ['E5', 4, 2], ['D5', 6, 2]],
    [['A4', 0, 2], ['D5', 2, 2], ['F#5', 4, 4]],
    [['G5', 0, 2], ['F#5', 2, 1], ['D5', 3, 1], ['B4', 4, 3], ['D5', 7, 1]],
    [['E5', 0, 2], ['G5', 2, 2], ['B4', 4, 3], ['A4', 7, 1]],
    [['C5', 0, 2], ['B4', 2, 1], ['A4', 3, 1], ['E5', 4, 2], ['D5', 6, 2]],
    [['G4', 0, 6]],
  ];
  const SLOW = { dawn: [['D5', 0, 4], ['G5', 4, 4]], d2: [['E5', 0, 6], ['D5', 6, 2]], d3: [['B4', 0, 4], ['D5', 4, 4]], d4: [['G4', 0, 8]], rain1: [['B4', 0, 3], ['E5', 4, 3]], rain2: [['G5', 0, 3], ['E5', 4, 3]], rain3: [['D5', 0, 3], ['B4', 4, 4]], rain4: [['A4', 0, 6]] };
  const line = (bars, from, tr = 0) => bars.flatMap((b, i) => (b ? placeBar(clock, b, from + i, tr) : []));
  const mel = {
    box: [...line([SLOW.dawn, SLOW.d2, SLOW.d3, SLOW.d4], 2, 12), ...line([SLOW.rain1, SLOW.rain2, SLOW.rain3, SLOW.rain4, SLOW.rain1, SLOW.rain2], 52), ...line([A[0], A[1], null, null, A[4], A[5], A[6], A[7]], 72, 12).filter((n) => n.t < T(74) || n.t > T(76))],
    pizz: [...line([A[0], A[1], A[6], A[3]], 7), ...line([A[2], A[4], A[6], A[3], A[2]], 26), ...line([A[0], A[2], null, A[3], A[6]], 43)],
    flute: [...line([A[0], A[1], A[2], A[3]], 11), ...line(A, 18), ...line([A[1], A[2], A[4], A[3], A[5], A[2], A[6], A[7]], 35), ...line([SLOW.d2, SLOW.d3, A[4], null, null, null, SLOW.d3, SLOW.d2, SLOW.dawn], 58), ...line([A[0], A[1], A[2], A[6], A[7]], 67)],
  };

  // ---------- events (picture + sound) ----------
  const ev = {
    title: T(1, 2), titleOut: T(4),
    licks: [T(8, 2), T(9, 0), T(9, 2)], wake: T(9, 3),
    list: [T(15, 1), T(15, 3), T(16, 1), T(16, 3)],
    bakerWave: T(19, 2), ducks: T(21, 2),
    jumps: [T(28, 0), T(28, 2), T(29, 0)], idea: T(30, 1), bump: T(31, 2),
    apples: ['G4', 'B4', 'D5', 'E5', 'G5', 'D5', 'B5'].map((n, i) => ({ t: T(32, i), midi: m(n), i })), bonk: T(34, 0),
    picks: [T(36, 0), T(36, 2), T(37, 0), T(37, 2)], peek: T(38, 2), munch: T(39, 2), leave: T(41, 0),
    hops: ['G4', 'B4', 'D5', 'E5', 'G5'].map((n, i) => ({ t: T(44, 0) + i * BEAT * 1.5, midi: m(n), i })), wobble: T(45, 2),
    leap: T(48, 0), splash: T(48, 1), plums: [T(49, 0), T(49, 2), T(50, 0)], shake: T(50, 3.5), shakeEnd: T(51, 3),
    rainIn: T(52, 1), rainOut: T(56, 2), rainbow: T(57, 0),
    reach: T(61, 2), chirp: [T(62, 1), T(62, 2.5), T(63, 1), T(63, 3), T(64, 1), T(64, 3)], decide: T(65, 2),
    taps: [T(75, 0), T(75, 0.5), T(75, 1)], land: T(75, 2), four: T(76, 3), lights: T(78, 2), end: T(79),
  };
  const markers = { title: ev.title, bump: { t: ev.bump, sync: 'a' }, bonk: { t: ev.bonk, sync: 'a' }, splash: { t: ev.splash, sync: 'a' }, tap: { t: ev.taps[0], sync: 'a' } };
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, S, m, chords, chordAt, mel, ev, markers, vo: LINES };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
