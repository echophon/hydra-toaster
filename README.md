# hydra-toaster

Effects from early video editing and effects systems, built for [Hydra](https://hydra.ojack.xyz) (hydra-synth 1.4.0) as **composable chain elements**. The systems include the NewTek Video Toaster, the Fairlight CVI, Grass Valley / Ampex / Quantel switchers and DVEs, and consumer video mixers. Every function is a native `src`, `coord`, `color`, `combine` or `combineCoord` that chains with Hydra's built-ins.

Sibling of [hydra-scan](https://github.com/echophon/hydra-scan) (scan-processor, beam and phosphor instruments) and [hydra-euro](https://github.com/echophon/hydra-euro) (modular video-synthesis operators).

## Use

```js
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')
```

Always load a **tagged** URL. jsDelivr and the browser cache branch URLs, so a branch URL can serve an older file. `loadScript` resolves even when the URL fails, so `hydraToaster.version` tells you what loaded.

| Function | Type | What it does |
|---|---|---|
| `b.matte(pattern, t=.5, soft=.05, invert=0, steps=0)` | combine | Turns any chain into a wipe pattern: its luma is when each pixel switches. The key goes into `b`'s alpha, so `a.layer(b.matte(p, t))` mixes exactly. Range-extended (Grass Valley US 5,283,652), so `t = 0` is all A and `t = 1` all B at any softness. `steps = 16` gives the Toaster's 16-level soft wipes. |
| `.mirror(x=.5, y=.5, h=1, v=0)` | coord | The Fairlight CVI mirror with a movable axis. `h` 1 keeps the left of `x`, −1 the right; `v` 1 keeps the top of `y` (Hydra's y is 0 at the top), −1 the bottom; 0 is off. |
| `a.wipe(b, t=.5, shape=0, soft=.02, angle=0, rep=1, cx=.5, cy=.5, border=0, br=1, bg=1, bb=1)` | combine | The broadcast pattern wipe (Grass Valley wipe solid). Shapes: 0 bar · 1 box · 2 diamond · 3 circle · 4 clock · 5 star · 6 cross · 7 barn door · 8 vee · 9 triangle · 10 pentagon · 11 hexagon · 12 heart · 13 keyhole · 14 eye · 15 rounded box · 16 sweep · 17 fan (sweep and fan pivot on `cx, cy`: put it on an edge or corner). Normalised over nine screen points so t 0 → 1 runs edge to edge; optional coloured border band. The edge is in screen space. |
| `wipePattern(shape=0, angle=0, rep=1, cx=.5, cy=.5)` | src | `.wipe`'s pattern on its own (grey = switch time) for `.matte`, so the edge can be warped, mirrored and combined: `modulateScrollX(osc(30, 0, 0), a)` ripples it (speed 0 = Grass Valley "Lock"), `.mult(p2)` is pattern MIX, `.nam(p2)` pattern NAM. |
| `a.nam(b, mode=0, soft=0)` | combine | Non-additive mix: the whole pixel of the brighter (0) or darker (1) source wins, so hues never blend. |
| `cellOrder(nx=8, ny=6, order=0, sub=1, seed=0)` | src | Grey arrival time per cell, a pattern for `.matte`: 0 random · 1 snake · 2 raster · 3 diagonal · 4 clockwise spiral · 5 waterfall (SMPTE 350) · 6 column snake. `sub` 1 runs a bar through each cell; `.matte(…, invert 1)` runs any order backwards (an outward spiral). |
| `.persp(rx=0, ry=0, rz=0, dist=2, x=0, y=0, s=1)` | coord | 3-D plane DVE: rotations in radians, `dist` = focal length in screen heights. Identity at the defaults. |
| `perspMatte(rx, ry, rz, dist, x, y, s, side=0)` | src | White where that plane is visible: `side` 0 front · 1 back · 2 both. Use `bg.layer(pic.persp(...P).mask(perspMatte(...P)))`. |
| `.cubeFace(face, rx=0, ry=0, rz=0, dist=2, x=0, y=0, s=1, depth=1)` | coord | The Toaster Cube: maps a picture onto one face of a box turned about its centre. Faces 0 front · 1 right · 2 back · 3 left · 4 top · 5 bottom; each is upright and unmirrored seen from outside. `depth` = box depth ÷ width. At rest face 0 fills the screen. |
| `cubeMatte(face, …same)` | src | White where that face is visible (`face` −1 = the whole silhouette). Front faces never overlap, so layer one keyed chain per face in any order. `ry` 0 → π/2 turns face 1 to the front. |
| `wrapSphere(tex=o0, bg, radius=.4, spin=0, tilt=0, light=.6, cx=.5, cy=.5, rep=1)` | src | Mirage-style globe: the output wrapped once round a sphere over the chain `bg`, with an anti-aliased rim. `light` 0 flat → 1 shaded; `rep` wraps it several times around. |
| `wrapSurface(tex=o0, bg, shape=0, size=.3, amt=.3, rx=.3, ry=0, rz=0, phase=0, rep=1, light=.6, dist=2)` | src | More Mirage shapes: 0 cylinder · 1 cone · 2 torus · 3 spiky sphere · 4 waving sheet. Ray-cast per pixel, so the near side hides the far side (the Mirage's Z-buffer, done by gathering). `rx, ry, rz` turn the shape; `phase` slides the texture round it (or moves the sheet's wave); `amt` is the height / tube / spike / wave size. |
| `composite(tex=o0, cycles=190, mode=0, smear=1, lines=240, crawl=1, tint=0, sat=1)` | src | NTSC composite round trip at the Toaster's 4 × subcarrier sampling. `mode` 0 notch (soft, rainbow cross-colour on fine detail) · 1 raw (sharp, a dot pattern over colour) · 2 comb (clean, dots only on horizontal colour edges). `smear` 1–3 cycles of chroma bleed; `crawl` 1 moves the dots each frame; `tint` and `sat` are the TV's hue and colour knobs. |
| `slats(tex=o0, bg, t=.5, n=6, dir=0, mode=0)` | src | Segmented moves of an output `tex` over the chain `bg`: mode 0 squeeze · 1 push off · 2 split · 3 squeeze to centre; `dir` 0 horizontal, 1 vertical. |
| `pageTurn(tex=o0, under, t=.5, angle=.6, radius=.08, back=0)` | src | Page turn on a cylinder over the chain `under`, with a contact shadow. `back` 0 light solid back, 1 the picture through the paper. |
| `mosaic(tex=o0, nx=32, ny=24, taps=4)` | src | Tile-averaged mosaic: each tile is the mean of `taps × taps` samples (≤ 8). |
| `live.recurse(prev, k=.875, adapt=4, mode=0)` | combine | The Quantel recursive framestore (US 4,163,249): keeps `k` of the stored `prev` each frame, less (mode 0, noise reduction) or more (mode 1, motion trails) where live and prev differ by more than ~1/`adapt`. Steps of at least 1/255 so 8-bit outputs settle. `src(s0).recurse(src(o1)).out(o1)`. |
| `tileStore(tex=o0, prev, n=2, idx=0)` | src | The Panasonic WJ-MX50 Multi: the output `tex` shrunk into tile `idx` of an n × n grid, the chain `prev` elsewhere; `idx` −1 writes nothing. Drive `idx` with `hydraToaster.counter`. |
| `.lumaLut(table=o0, row=0, filter=0, poster=0, bw=1, blur=0, comp=0)` | color | ChromaF/X: recolour through any output used as a table (x = level, y = row; the Toaster's had 120 rows). `filter` 1 uses the screen row; `poster` bands into that many levels, each read at its centre. `bw` 1 (B&W) replaces the colour; `bw` 0 (Color) looks up the composite signal, four samples Y ∓ I, Y ∓ Q through the same table, as the Toaster did (Open Video Toaster source), so a normal table passes the picture through and a negative one also flips its hue. `blur` 1 is the Blurred posterization; `comp` 1 reads on the Toaster's 96-column axis. |
| `live.keyTrail(prev, clip=.5, soft=.05, mode=0)` | combine | The Toaster's Trail on WHT (mode 0) / BLK (mode 1): live is written over the stored `prev` only where its luma is above (below) `clip`, with no clear. `src(s0).keyTrail(src(o1), .6).out(o1)`. Decay Trails = `.recurse(prev, k, 0)`. |

**Parameter helpers** (plain JS; they return `() => number` for any argument):

| Helper | What it does |
|---|---|
| `hydraToaster.glide(target, rate)` | The CVI's Glide: follows `target` (number or function) at most `rate` units/s, a linear slew. `rate` can be a function too; 0 follows instantly. |
| `hydraToaster.gate(mode, a, b)` | 0/1 per frame: `'strobe'` every `a` frames · `'burst'` `a` on, `b` off · `'shatter'` flips every `1/a` frames · `'beat'` on the frame `a.fft[b]` rises past `a`. Freeze: `src(oN).blend(live, gate('strobe', 8)).out(oN)`. Put effects on `live`, not after `.blend()`: anything after it re-processes the held frame every frame, so it never freezes. |

| `hydraToaster.tbar(dur, { curve, mode, hold, go })` | The Toaster's Auto: a T-bar position 0 → 1. `dur` is a Toaster Medium speed (NT-Toaster's measured 2.0 durations, fields at 59.94 Hz): `'wipe'` 49 · `'push'` 54 · `'fade'` 64 · `'trj'` 88 · `'fire'` 113 · `'shatter'` 158 · `'cube'` 213 · `'spin'` 372 · `'sheep'` 670, or seconds. `curve` `'s'` (2.0 S-curve, default) / `'linear'`; `mode` `'pingpong'` / `'loop'` / `'once'`; `hold` s at each end; `go`: a function whose rising edge runs the bar to the other end (Auto on demand). |

| `hydraToaster.counter(trigger, n, { once, pulse })` | 0 … n − 1, stepping on each frame `trigger()` is truthy (a gate) and holding in between. `once` stops at −1 after n (the WJ-MX50's ONCE); `pulse` is −1 except on trigger frames (one still per trigger). For `tileStore`'s `idx`. |

| `hydraToaster.chroma(name, { authentic })` | A ChromaF/X table as an unrendered chain of built-ins, for `.lumaLut`: `chroma('Fire').out(o3)`. Presets in `chroma.list`, by the manual's names (Fire, Nuke, Gold, Chrome, Fade to Neg, Hue Bands, Snow Mids, …); their contents are reconstructions, since the original preset files aren't in the released source. Builders: `chroma.strip` (normal, negative, spread, spectrum, snow, poster) and `chroma.tool` (vspread, shift, nuke, vspectrum, vposter), following the source's table tools. `authentic` lays the strip on the 96-column axis (for `lumaLut` `comp` 1). |

All step once per frame (chroma has no state), however many arguments use the same helper.

```js
// a noise-torn bar wipe between two Hydra sources, then mirrored like a CVI
osc(20, .1, 1.2).layer(voronoi(5, .3, .3).matte(gradient().r().add(noise(4).color(.2, .2, .2, 0)), () => (time / 6) % 1, .08))
  .mirror(.5, .5, 1, 0).out()
```

## Develop

```sh
node dev/serve.mjs          # http://localhost:8789/?ex=matte
```

The harness shows the four outputs as quads (o0 top-left, o2 top-right, o1 bottom-left, o3 bottom-right) and reloads the library on every page load.

## Examples

| Example | Shows |
|---|---|
| `matte` | bar, iris, 16-level noise and luma wipes |
| `matte-modes` | soft, t, invert and steps each on their own |
| `matte-hydra` | noise-torn front, `repeat` irises, `posterize` slats, two stacked wipes |
| `mirror` | drifting axis, quad mirror, mirrored figure, CVI overlap mirror |
| `mirror-modes` | the four directions on a readable image |
| `mirror-hydra` | mirror before vs after `scale`, CVI look with `kaleid`/`pixelate`/`posterize`, mirrored feedback |
| `wipe` | soft angled bar, bordered iris, repeated star, clock |
| `wipe-modes` | all 18 shapes, border width, rep, angle + centre |
| `wipe-hydra` | warped pictures with a steady edge, recoloured transition, nested wipes, Toaster pixelation |
| `wipePattern` | heart iris, 16-level keyhole, corner sweep, heart contours |
| `wipePattern-modes` | all 18 shapes, sweep pivots round the frame, rep, angle |
| `wipePattern-hydra` | rippled "Lock" edge, pattern NAM, mirrored sweeps (saloon doors), a torn fan |
| `nam` | brighter / darker / soft, against a per-channel add |
| `nam-modes` | mode 0, mode 1, soft sweep, mode toggle |
| `nam-hydra` | keyless titles, three sources, a "lighten" trail, kaleid + colorama |
| `cellOrder` | snake, spiral, random blocks, the raw pattern |
| `cellOrder-modes` | the seven orders, sub on/off, grid size, reseeding |
| `cellOrder-hydra` | mirrored box snake, modulated snake, per-pixel Disintegrate, repeat + colorama |
| `persp` | tumble, flip to a second source, fly-in, Toaster pixelation |
| `persp-modes` | rx, ry, rz with offsets, perspective strength |
| `persp-hydra` | a modulated texture, drop shadow, a wipe being tumbled, a feedback DVE tunnel |
| `slats` | full-screen squeeze, vertical blinds, barn doors |
| `slats-modes` | the four modes, slat count, direction |
| `slats-hydra` | a true push, squeeze trails, blinds + kaleid |
| `pageTurn` | corner peel, see-through back, slow roll |
| `pageTurn-modes` | angle all the way round, radius, back |
| `pageTurn-hydra` | a moving page underneath, two turns, pixelated |
| `mosaic` | averaged mosaic vs built-in `pixelate`, changing tile size |
| `mosaic-modes` | taps 1 → 8, tile size, stripes and columns |
| `mosaic-hydra` | posterize + colorama, a block luma wipe, blocky trails |
| `lumaLut` | row cycling, Filter mode, Color mode, the table |
| `lumaLut-modes` | posterized luma, bw toggle, filter toggle |
| `lumaLut-hydra` | a live voronoi table, the Fade-to-Neg table and its fade |
| `chroma` | six presets in turn, through B&W, Color and Filter modes |
| `chroma-modes` | the vertical tools: shift, nuke, vposter, vspread |
| `chroma-hydra` | a noise-licked Fire table, a T-bar table walk, a wipe to the coloured picture, Blurred posterization in Color mode |
| `keyTrail` | Trail on WHT, Trail on BLK, stepped once per colour frame |
| `keyTrail-modes` | clip, soft, WHT ↔ BLK |
| `keyTrail-hydra` | matte first, Decay Trails via `.recurse`, a Transporter interpretation |
| `cube` | the Toaster Cube transition, four-sided spin, six-source tumble, vertical roll |
| `cube-modes` | depth, perspective, offsets + size, a colour map of the faces |
| `cube-hydra` | per-face lighting, silhouette drop shadow, a feedback cube, faces carrying wipes |
| `wrapSphere` | lit spinning globe, tilting double wrap, flat bouncing ball |
| `wrapSphere-modes` | spin, tilt, radius + light on a grid |
| `wrapSphere-hydra` | globe trails, a wall of globes, spheres inside spheres, a live texture |
| `wrapSurface` | a turning cylinder, a tumbling torus, the spiky sphere |
| `wrapSurface-modes` | the five shapes in turn; tube radius + light; phase, rep and perspective |
| `wrapSurface-hydra` | a drum inside a drum, the drums on a composite TV, a waving flag with a zooming trail |
| `composite` | notch, raw and comb decoders on saturated shapes and subcarrier-rate stripes |
| `composite-modes` | tint, chroma smear, subcarrier cycles |
| `composite-hydra` | generation loss (a dub of a dub), time-base error, the artefacts alone |
| `glide-gate` | glided vs raw jumps, strobe freeze, shatter flicker |
| `glide-gate-modes` | strobe 4, burst 20/40, shatter 1/4, glide rate switching |
| `glide-gate-hydra` | glided DVE angles, a glided burst as a timed wipe, strobe + mirror, beat freeze |
| `recurse` | grain averaged away, a slow average, the "disappear when stationary" motion key |
| `recurse-modes` | k, adapt, mode 0 vs 1, the 1/255 floor settling |
| `recurse-hydra` | motion-only DVE trails, grain cleaned before posterize, a motion-only zoom trail, kaleid |
| `tileStore` | Multi 4 with a live tile, Multi 9 one still per second, Multi 16 once |
| `tileStore-modes` | grid size stepping, freezing with idx −1, tiles walked by hand |
| `tileStore-hydra` | a grid of itself, a fading grid that shows the order, mirrored Multi of a pixelated DVE |
| `tbar` | wipe, Cube and push at the Toaster's own speeds |
| `tbar-modes` | pingpong, loop, linear vs S-curve, Auto on a gate |
| `tbar-hydra` | a tumble, ChromaF/X Transition mode walking a table, a spiral at Shatter speed |

## Design rules

* Every function is a native chain element and every argument is a plain float (or `() => …`).
* Function-valued `setFunction` defaults break compilation in hydra-synth 1.4, so all defaults are numbers.
* Out-of-range reads from `src(oN)` wrap around (measured); functions that move a picture must mask outside it themselves.
* **Combine functions get no coordinates**: hydra passes only `_c0`, `_c1`. `gl_FragCoord.xy / resolution` equals `_st` (y 0 at the top, measured), so `.wipe` uses that. Coord functions after a combine therefore move the pictures but not a screen-space edge.
* Outputs are read with **nearest-texel** sampling, not bilinear (measured).
* Hydra shows no message for a shader that fails to compile: the output just goes black. `half` is a reserved word in GLSL ES 1.0.
* `scrollX`, `scrollY` and the `modulateScroll*` functions return `fract(st)`: they wrap as they apply, so any scale meant to act on the unwrapped coordinate must come before them in the chain.
* `atan(0, 0)` is undefined in GLSL and returns NaN on some GPUs (measured). A NaN poisons any `min`/`max` it reaches, so nudge a point off the origin before taking its angle.
* `kaleid` returns its folded coordinates without re-centring them, so it samples a thin wedge beside the top-left corner, not around the centre.
* `repeat(n, m)` keeps round things round only when `n = m`.
* Effects already possible with built-ins or the sibling packages get a recipe, not a new function.

## Plan

From the research shortlist (local only; `research/` is in `.gitignore`):

1. ✅ `.matte` — combine
2. ✅ `.mirror` — coord
3. ✅ `.wipe` — combine: the Grass Valley pattern generator with borders
4. ✅ `.lumaLut` — color + texture: the ChromaF/X family
5. ✅ `.persp` — coord, with ✅ `perspMatte` — src: flips, tumbles, fly-ins
6. ✅ `cellOrder` — src: snake, spiral and block wipes, CVI Disintegrate
7. ✅ `slats` — src: push, slide, squeeze, split, blinds
8. ✅ `pageTurn` — src
9. ✅ `.nam` — combine: non-additive mix
10. ✅ `mosaic` — src: tile-averaged mosaic

11. ✅ `hydraToaster.glide` / `hydraToaster.gate` — CVI Glide and Strobe / Burst / Shatter / beat timing
12. ✅ `wrapSphere` — src: Mirage-style globe
13. ✅ `cubeFace` / `cubeMatte` — coord + src: the Toaster Cube
14. ✅ `wipePattern` — src, and 9 more wipe shapes (polygons, heart, keyhole, eye, rounded box, sweep, fan)
15. ✅ `cellOrder` waterfall and column snake
16. ✅ `hydraToaster.tbar` — the Toaster's Auto at its measured speeds
17. ✅ `.recurse` — combine: Quantel motion-adaptive recursive framestore
18. ✅ `tileStore` + `hydraToaster.counter` — src: Panasonic Multi 4/9/16-still grid
19. ✅ `.lumaLut` Color mode from the Open Video Toaster source (four composite samples), band-centre posterize, `blur`, `comp`
20. ✅ `hydraToaster.chroma` — ChromaF/X presets and table tools from built-ins
21. ✅ `.keyTrail` — combine: Trail on WHT / BLK
22. ✅ `wrapSurface` — src: Mirage cylinder, cone, torus, spiky sphere, waving sheet (sphere-traced)
23. ✅ `composite` — src: NTSC composite encode / decode (notch, raw, comb; dot crawl, cross-colour, smear)

## License

AGPL-3.0; see [LICENSE](LICENSE).
