# Arlo & Biscuit kit: read this, not the source

Cozy painterly village, from `projects/berry-hill-morning` (Animation Studio, 1920×1080, 24 fps). `sets.jpg` shows every set.
Open a `.js` file only to change it, and then only the lines you need (Grep, then Read with offset).

## New film
1. `node .claude/skills/animation-studio/scripts/new-project.js projects/<name>`
2. Copy `paint.js`, `cast.js`, `sets.js`, `sounds.js`. In `index.html`, load `paint.js`, `cast.js`, `sets.js`, then your scenes, then `film.js` (all after `engine/video/boot.js`).
3. `template/` is the finished film, for patterns only: `score.js` + `lines.js` (80 BPM, 80 bars × 3 s, narration timed in bars), `song.js` (mix, GAIN table), `sc1-3.js` (acting), `film.js` (shot list). Don't reuse its story, melody or narration in a new film.
4. Post look: `post: { paper: 0.28, vignette: 0.16, grain: 0.035 }`. Narrator: Kokoro `af_heart`, rate 150.

## sets.js → `globalThis.SET`
`SET.name(ctx, cam, t, o)`; `cam = { x: 960, y: 560, z: 1 }`. Put characters in `o.actors = (c) => …` (world pixels, right depth, under foreground grass).

| Set | Options | Ground y for feet |
|---|---|---|
| `dawnVillage` | `sun` 0..1 | overview, no actors needed |
| `bedroom` | `quilt: false`, `front(c)` over the quilt | 960 |
| `yard` (Nana's cottage) | | 900 |
| `lane` (endless, pan `cam.x`; bakery at x -1400..0) | | 900 |
| `orchard` | `bump` time, `falls` 7 times; `SET.ORCH {tree, basket, hang}` | 900 |
| `hedge` | | 900 |
| `stream` | `hops` times (stones dip); `SET.STONES` [x, y] ×5; `SET.splash(c, x, y, age)` | stones / 1000+ right bank |
| `oak` | `wet` 0..1, `clear` 0..1, `rainbow` 0..1, `close: 1` for close shots | 880 |
| `windyHill` | `pear: false`, `rainbow`; `SET.hillY(x)` | `hillY(x) + 22..104`, scale 0.4-0.6 |
| `hilltop` | `pear: false`, `chicks`, `rainbow` | 900 |
| `sunset` | `sun` 0..1, `t0` shot start | 900 |
| `kitchen` | `window` 0..1 open; `SET.fire`, `SET.pie(c, x, y, w, t)` | 940 |
| `table(ctx, t, o)` (no cam) | close-up | things at 900 |
| `nightCottage` | `lit` 0..1 | 900 |
| `fields(ctx, cam, t)` | far background only: add your own ground | |

Lights, `SET.L`: `dawn room day noon gold rain dusk fire`. Walk phase from distance: `SET.bw(d, s)` boy, `SET.dw(d, s)` dog (feet don't slide).

## cast.js → `globalThis.C` (draw with lit wrappers: `SET.boy(ctx, o, light)`, likewise `dog nana baker hedgehog bird duck`)
All: `x, y` (feet), `s`, `f` ±1 facing, `eyes 'open'|'happy'|'closed'|'wide'`, `look [x,y]`, `headRot`, `blink`.
- **boy** (Arlo): `walk` phase or null, `pose 'stand'|'sit'`, `hop`, `crouch`, `lean`, `handN/handF [x,y]` (IK, local), `feet`, `basket {a,b,p,r}` or null, `mouth 'smile'|'grin'|'open'|'o'|'flat'|'sad'`, `talk`, `brow`, `hat`, `wet`, `hold(ctx, hand)`.
- **dog** (Biscuit): `walk`, `run`, `pose 'stand'|'sit'|'sleep'`, `hop`, `stretch`, `wag`, `ear`, `tongue`, `mouth` 0..1, `hx/hy`, `wet`, `band`, `hold(ctx)` (in the mouth).
- **nana**: `handN/handF`, `mouth`, `talk`, `hold`. **baker**: `wave`. **hedgehog**: `peek berry munch`. **bird**: `flap beak carry col belly`. **duck**: `p` phase, `baby`, `quack`.
- Raw: `C.chick`, `C.butterfly(ctx,x,y,s,t,col)`, `C.bee`, `C.farBird`, `C.boyHead`, `C.dogHead`, `C.ik`, `C.limb`.
- New characters: build on `C.limb`, `C.ik`, `C.eye`, `C.mouth`; draw them inside `P.lit(ctx, box, draw, light)` with `P.shadow`.

## paint.js → `globalThis.P` (for new sets)
- Cache static art: `P.bake(ctx, key, draw)` or `P.put(ctx, P.layer(key, x, y, w, h, draw, {blur}))`. Keys must be unique per drawing; about 46 layers are kept.
- Parallax: `P.view(ctx, cam, depth, fn)` (0.06 sky … 1 actors … 1.3 foreground).
- Nature: `sky cloud hill meadow treeline tree bush cypress clump blades fringe flower leaf leaves road fence wallStone trunk branch`. Palettes `P.GREEN AUT OLIVE`.
- `cottage(ctx, x, y, s, {thatch, plaster, door, lit, flip, wins, doorX, sign, ivy})`.
- Air: `glow rays motes mist smoke grade`. Fruit: `apple plum berry pear basket`.

## sounds.js (Node, next to song.js)
`fluteNote(midi, dur)`, `bark(pitch, seed)`, `chirp`, `birdsong(seed)`, `splashSnd(len, seed)`, `step(seed)`, `plop`, `thunk(f)`, `quack(seed)` return mono arrays; `bed(bus, t0, t1, gain, {lo, hi, mod})` writes wind, water or fire noise.

## Gotchas
- If Kokoro says "not available" while other renders run, raise the 8000 ms probe timeout in the film's own `engine/audio/voice.js` (line 26) to 90000.
- Each set redraws its cached layers after about 46 others; cut between big sets rather than mixing many in one shot.
- Keep arms off faces (IK hands at face height) and don't seat the dog over the boy's face.
