// THE FILM: shot list. Every shot sits on the score's bar lines.
(function () {
  const S = globalThis.SCORE, X = globalThis.X; const { T } = S;
  const F = { type: 'fade', dur: 1.0 }, f = { type: 'fade', dur: 0.5 };
  const sh = (at, fn, n = 0, tr = f) => ({ at: T(at), in: tr, draw: (ctx, t, s) => X[fn] && X[fn](ctx, t, { ...s, n }) });
  const film = Shots.film([
    sh(0, 'dawn', 0, 'cut'), sh(7, 'bed', 0, F),
    sh(11, 'yard', 0, F), sh(13, 'yard', 1), sh(15, 'list', 0),
    sh(18, 'lane', 0, F), sh(20, 'lane', 1), sh(21, 'lane', 0),
    sh(26, 'orchard', 0, F), sh(28, 'orchard', 1), sh(30, 'orchard', 2), sh(31, 'orchard', 3), sh(33.75, 'orchard', 4),
    sh(35, 'hedge', 0, F), sh(36, 'hedge', 1), sh(38, 'hedge', 2), sh(40, 'hedge', 3),
    sh(43, 'stream', 0, F), sh(46, 'stream', 1), sh(47.5, 'stream', 2), sh(49, 'stream', 3), sh(50.5, 'stream', 4),
    sh(52, 'rain', 0, F), sh(54, 'rain', 1), sh(56.5, 'rain', 2),
    sh(58, 'hill', 0, F), sh(61, 'hill', 1), sh(62.5, 'hill', 2), sh(65, 'hill', 3),
    sh(67, 'sunset', 0, F), sh(70, 'sunset', 1),
    sh(72, 'kitchen', 0, F), sh(74, 'kitchen', 1), sh(76, 'kitchen', 2), sh(77.5, 'kitchen', 3, F), sh(78.5, 'nightOut', 0, F),
  ], { end: S.DURATION });
  Studio.film({ draw: film, post: { paper: 0.28, vignette: 0.16, grain: 0.035 }, fadeOut: 1.4 });
})();
