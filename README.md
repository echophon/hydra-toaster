# hydra-toaster

Effects from early video editing and effects systems, built for [Hydra](https://hydra.ojack.xyz) (hydra-synth 1.4.0) as **composable chain elements**. The systems include the NewTek Video Toaster, the Fairlight CVI, Grass Valley / Ampex / Quantel switchers and DVEs, and consumer video mixers. Every function is a native `src`, `coord`, `color`, `combine` or `combineCoord` that chains with Hydra's built-ins.

Sibling of [hydra-scan](https://github.com/echophon/hydra-scan) (scan-processor, beam and phosphor instruments) and [hydra-euro](https://github.com/echophon/hydra-euro) (modular video-synthesis operators).

## Use

```js
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.3.0/hydra-toaster.js')
```

Always load a **tagged** URL. jsDelivr and the browser cache branch URLs, so a branch URL can serve an older file. `loadScript` resolves even when the URL fails, so `hydraToaster.version` tells you what loaded.

| Function | Type | What it does |
|---|---|---|
| `b.matte(pattern, t=.5, soft=.05, invert=0, steps=0)` | combine | Turns any chain into a wipe pattern: its luma is when each pixel switches. The key goes into `b`'s alpha, so `a.layer(b.matte(p, t))` mixes exactly. Range-extended (Grass Valley US 5,283,652), so `t = 0` is all A and `t = 1` all B at any softness. `steps = 16` gives the Toaster's 16-level soft wipes. |
| `.mirror(x=.5, y=.5, h=1, v=0)` | coord | The Fairlight CVI mirror with a movable axis. `h` 1 keeps the left of `x`, −1 the right; `v` 1 keeps the top of `y` (Hydra's y is 0 at the top), −1 the bottom; 0 is off. |
| `a.wipe(b, t=.5, shape=0, soft=.02, angle=0, rep=1, cx=.5, cy=.5, border=0, br=1, bg=1, bb=1)` | combine | The broadcast pattern wipe (Grass Valley wipe solid). Shapes: 0 bar · 1 box · 2 diamond · 3 circle · 4 clock · 5 star · 6 cross · 7 barn door · 8 vee. Normalised over nine screen points so t 0 → 1 runs edge to edge; optional coloured border band. The edge is in screen space. |
| `a.nam(b, mode=0, soft=0)` | combine | Non-additive mix: the whole pixel of the brighter (0) or darker (1) source wins, so hues never blend. |
| `cellOrder(nx=8, ny=6, order=0, sub=1, seed=0)` | src | Grey arrival time per cell, a pattern for `.matte`: 0 random · 1 snake · 2 raster · 3 diagonal · 4 clockwise spiral. `sub` 1 runs a bar through each cell. |
| `.persp(rx=0, ry=0, rz=0, dist=2, x=0, y=0, s=1)` | coord | 3-D plane DVE: rotations in radians, `dist` = focal length in screen heights. Identity at the defaults. |
| `perspMatte(rx, ry, rz, dist, x, y, s, side=0)` | src | White where that plane is visible: `side` 0 front · 1 back · 2 both. Use `bg.layer(pic.persp(...P).mask(perspMatte(...P)))`. |
| `.cubeFace(face, rx=0, ry=0, rz=0, dist=2, x=0, y=0, s=1, depth=1)` | coord | The Toaster Cube: maps a picture onto one face of a box turned about its centre. Faces 0 front · 1 right · 2 back · 3 left · 4 top · 5 bottom; each is upright and unmirrored seen from outside. `depth` = box depth ÷ width. At rest face 0 fills the screen. |
| `cubeMatte(face, …same)` | src | White where that face is visible (`face` −1 = the whole silhouette). Front faces never overlap, so layer one keyed chain per face in any order. `ry` 0 → π/2 turns face 1 to the front. |
| `wrapSphere(tex=o0, bg, radius=.4, spin=0, tilt=0, light=.6, cx=.5, cy=.5, rep=1)` | src | Mirage-style globe: the output wrapped once round a sphere over the chain `bg`, with an anti-aliased rim. `light` 0 flat → 1 shaded; `rep` wraps it several times around. |
| `slats(tex=o0, bg, t=.5, n=6, dir=0, mode=0)` | src | Segmented moves of an output `tex` over the chain `bg`: mode 0 squeeze · 1 push off · 2 split · 3 squeeze to centre; `dir` 0 horizontal, 1 vertical. |
| `pageTurn(tex=o0, under, t=.5, angle=.6, radius=.08, back=0)` | src | Page turn on a cylinder over the chain `under`, with a contact shadow. `back` 0 light solid back, 1 the picture through the paper. |
| `mosaic(tex=o0, nx=32, ny=24, taps=4)` | src | Tile-averaged mosaic: each tile is the mean of `taps × taps` samples (≤ 8). |
| `.lumaLut(table=o0, row=0, filter=0, poster=0, bw=1)` | color | ChromaF/X: recolour by luma through any output used as a table (x = luma, y = row). `filter` 1 uses the screen row; `poster` bands luma first; `bw` 0 adds the table's colour to the original. |

**Parameter helpers** (plain JS; they return `() => number` for any argument):

| Helper | What it does |
|---|---|
| `hydraToaster.glide(target, rate)` | The CVI's Glide: follows `target` (number or function) at most `rate` units/s, a linear slew. `rate` can be a function too; 0 follows instantly. |
| `hydraToaster.gate(mode, a, b)` | 0/1 per frame: `'strobe'` every `a` frames · `'burst'` `a` on, `b` off · `'shatter'` flips every `1/a` frames · `'beat'` on the frame `a.fft[b]` rises past `a`. Freeze: `src(oN).blend(live, gate('strobe', 8)).out(oN)`. Put effects on `live`, not after `.blend()`: anything after it re-processes the held frame every frame, so it never freezes. |

Both step once per frame, however many arguments use the same helper.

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
| `wipe-modes` | all nine shapes, border width, rep, angle + centre |
| `wipe-hydra` | warped pictures with a steady edge, recoloured transition, nested wipes, Toaster pixelation |
| `nam` | brighter / darker / soft, against a per-channel add |
| `nam-modes` | mode 0, mode 1, soft sweep, mode toggle |
| `nam-hydra` | keyless titles, three sources, a "lighten" trail, kaleid + colorama |
| `cellOrder` | snake, spiral, random blocks, the raw pattern |
| `cellOrder-modes` | the five orders, sub on/off, grid size, reseeding |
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
| `cube` | the Toaster Cube transition, four-sided spin, six-source tumble, vertical roll |
| `cube-modes` | depth, perspective, offsets + size, a colour map of the faces |
| `cube-hydra` | per-face lighting, silhouette drop shadow, a feedback cube, faces carrying wipes |
| `wrapSphere` | lit spinning globe, tilting double wrap, flat bouncing ball |
| `wrapSphere-modes` | spin, tilt, radius + light on a grid |
| `wrapSphere-hydra` | globe trails, a wall of globes, spheres inside spheres, a live texture |
| `glide-gate` | glided vs raw jumps, strobe freeze, shatter flicker |
| `glide-gate-modes` | strobe 4, burst 20/40, shatter 1/4, glide rate switching |
| `glide-gate-hydra` | glided DVE angles, a glided burst as a timed wipe, strobe + mirror, beat freeze |

## Design rules

* Every function is a native chain element and every argument is a plain float (or `() => …`).
* Function-valued `setFunction` defaults break compilation in hydra-synth 1.4, so all defaults are numbers.
* Out-of-range reads from `src(oN)` wrap around (measured); functions that move a picture must mask outside it themselves.
* **Combine functions get no coordinates**: hydra passes only `_c0`, `_c1`. `gl_FragCoord.xy / resolution` equals `_st` (y 0 at the top, measured), so `.wipe` uses that. Coord functions after a combine therefore move the pictures but not a screen-space edge.
* Outputs are read with **nearest-texel** sampling, not bilinear (measured).
* Hydra shows no message for a shader that fails to compile: the output just goes black. `half` is a reserved word in GLSL ES 1.0.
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

## License

AGPL-3.0; see [LICENSE](LICENSE).
