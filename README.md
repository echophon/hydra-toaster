# hydra-toaster

Effects from early video editing and effects systems for [Hydra](https://hydra.ojack.xyz) (hydra-synth 1.4.0), built as **composable chain elements**. The systems include the NewTek Video Toaster, the Fairlight CVI, Grass Valley / Ampex / Quantel switchers and DVEs, and consumer video mixers. Every function is a native `src`, `coord`, `color` or `combine` that chains with Hydra's built-ins.

Sibling of [hydra-scan](https://github.com/echophon/hydra-scan) (scan-processor, beam and phosphor instruments) and [hydra-euro](https://github.com/echophon/hydra-euro) (modular video-synthesis operators).

## Use

```js
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')
// a noise-torn bar wipe between two Hydra sources, then mirrored like a CVI
osc(20, .1, 1.2).layer(voronoi(5, .3, .3).matte(gradient().r().add(noise(4).color(.2, .2, .2, 0)), () => (time / 6) % 1, .08))
  .mirror(.5, .5, 1, 0).out()
```

Always load a **tagged** URL. jsDelivr and the browser cache branch URLs, so a branch URL can serve an older file. `loadScript` resolves even when the URL fails, so `hydraToaster.version` tells you what loaded.

The full reference (arguments, maths, sources) is the comment block at the top of [`hydra-toaster.js`](hydra-toaster.js). The tables below are the overview.

### Transitions

| Function | Type | What it does |
|---|---|---|
| `b.matte(pattern, t, soft, invert, steps)` | combine | Turns any chain into a wipe pattern: its luma is when each pixel switches, keyed into `b`'s alpha so `a.layer(b.matte(p, t))` mixes exactly. Range-extended (Grass Valley), so `t` 0 and 1 are clean at any softness; `steps` 16 gives the Toaster's soft wipes. |
| `a.wipe(b, t, shape, soft, angle, rep, cx, cy, border, br, bg, bb)` | combine | The broadcast pattern wipe in one call: 18 shapes (bar, box, diamond, circle, clock, star, cross, barn door, vee, polygons, heart, keyhole, eye, rounded box, sweep, fan), rotation, repeats, positioner and a coloured border. |
| `wipePattern(shape, angle, rep, cx, cy)` | src | `.wipe`'s pattern on its own, for `.matte`: warp it, mirror it, multiply two (pattern MIX). |
| `cellOrder(nx, ny, order, sub, seed)` | src | A cell-by-cell arrival pattern for `.matte`: random, snake, raster, diagonal, spiral, waterfall, column snake (the CVI's Disintegrate). |
| `a.nam(b, mode, soft)` | combine | Non-additive mix: the whole pixel of the brighter (or darker) source wins, so hues never blend. |

### DVE moves

| Function | Type | What it does |
|---|---|---|
| `.persp(rx, ry, rz, dist, x, y, s)` · `perspMatte(…, side)` | coord · src | A picture on a 3-D plane: flips, tumbles, fly-ins; the matte keys its front, back or both. |
| `.cubeFace(face, rx, ry, rz, dist, x, y, s, depth)` · `cubeMatte(face, …)` | coord · src | The Toaster Cube: a picture on each face of a turning box, and each face's key. |
| `slats(tex, bg, t, n, dir, mode)` | src | Segmented moves: squeeze, push, split, blinds. |
| `pageTurn(tex, under, t, angle, radius, back)` | src | A page turn on a cylinder (Sony's back-over-front), with a contact shadow. |

### Mirage shapes

| Function | Type | What it does |
|---|---|---|
| `wrapSphere(tex, bg, radius, spin, tilt, light, cx, cy, rep)` | src | A spinning, tilting globe with an anti-aliased rim. |
| `wrapSurface(tex, bg, shape, size, amt, rx, ry, rz, phase, rep, light, dist)` | src | Cylinder, cone, torus, spiky sphere or waving sheet, ray-cast per pixel so the near side hides the far side. |

### Picture effects

| Function | Type | What it does |
|---|---|---|
| `.mirror(x, y, h, v)` | coord | The Fairlight CVI mirror with a movable axis. |
| `mosaic(tex, nx, ny, taps)` | src | Tile-*averaged* mosaic (the Toaster's definition), not point samples. |
| `.lumaLut(table, row, filter, poster, bw, blur, comp)` | color | ChromaF/X: recolour through any output used as a table. B&W replaces the colour; Color looks the composite signal up four times, as the Toaster did. Cycle, Filter, posterize and Blurred modes. |
| `composite(tex, cycles, mode, smear, lines, crawl, tint, sat)` | src | NTSC composite round trip at the Toaster's 4 × subcarrier sampling: notch, raw or comb decoder, with dot crawl, cross-colour, chroma smear, tint and colour. |

### Framestores

| Function | Type | What it does |
|---|---|---|
| `live.recurse(prev, k, adapt, mode)` | combine | The Quantel recursive framestore: noise reduction, or trails only where things move. |
| `live.keyTrail(prev, clip, soft, mode)` | combine | The Toaster's Trail on WHT / BLK: bright (or dark) parts written into the store with no clear. |
| `tileStore(tex, prev, n, idx)` | src | The Panasonic Multi: stills in a 2×2, 3×3 or 4×4 grid. |

Framestores read their own output: `src(s0).recurse(src(o1)).out(o1)`.

### Helpers

Plain JS; each returns `() => number` (or a chain) for any argument, and steps once per frame however many arguments use it.

| Helper | What it does |
|---|---|
| `hydraToaster.tbar(dur, { curve, mode, hold, go })` | The Toaster's Auto: a T-bar 0 → 1 at its measured speeds (`'wipe'`, `'push'`, `'fade'`, `'cube'`, `'spin'`, `'sheep'` …) or in seconds. |
| `hydraToaster.glide(target, rate)` | The CVI's Glide: a linear slew towards a target. |
| `hydraToaster.gate(mode, a, b)` | 0 / 1 per frame: strobe, burst, shatter or beat. Freeze: `src(oN).blend(live, gate('strobe', 8)).out(oN)`. |
| `hydraToaster.counter(trigger, n, { once, pulse })` | Steps 0 … n − 1 on each trigger: `tileStore`'s tile index. |
| `hydraToaster.chroma(name, { authentic })` | A ChromaF/X table built from Hydra built-ins (Fire, Nuke, Gold, Chrome, Fade to Neg, …: `chroma.list`), plus `chroma.strip` and `chroma.tool` to build your own. The presets are reconstructions; the originals aren't in the released source. |

## Examples

[`examples/`](examples) holds 63 sketches. Paste one into the [Hydra editor](https://hydra.ojack.xyz); each loads the tagged library itself and uses all four outputs, with a header comment saying what each shows. Every function has three:

* `name.js` the function at work;
* `name-modes.js` its arguments, one per output;
* `name-hydra.js` the function chained with Hydra's built-ins and the rest of the library.

Good places to start:

| Example | What it shows |
|---|---|
| `wipe-modes` | all 18 wipe shapes in turn |
| `cube` | the Toaster Cube transition |
| `chroma` | ChromaF/X presets through B&W, Color and Filter modes |
| `composite-hydra` | generation loss, time-base error, and the composite artefacts alone |
| `wrapSurface-hydra` | a drum inside a drum, seen on a composite TV |
| `tbar-hydra` | a ChromaF/X Transition walking a table at Fire speed |

## Develop

```sh
node dev/serve.mjs          # http://localhost:8789/?ex=matte
```

The harness reloads the library on every page load and shows the four outputs as quads: o0 top-left, o2 top-right, o1 bottom-left, o3 bottom-right.

## Design rules

* Every function is a native chain element and every argument is a plain number (or `() => …`). Function-valued `setFunction` defaults break compilation in hydra-synth 1.4.
* Effects already possible with built-ins or the sibling packages get a recipe in the examples, not a new function.
* **Combine functions get no coordinates**: Hydra passes only `_c0`, `_c1`. `gl_FragCoord.xy / resolution` equals `_st` (y 0 at the top), so screen-space edges use that, and coord functions after a combine move the pictures but not the edge.
* Outputs are read with **nearest-texel** sampling, and out-of-range reads of `src(oN)` wrap: functions that move a picture mask outside it themselves.
* An output is both a picture and a variable: an output written and read by different lines in one sketch is a feedback loop.
* `shape()` has alpha 1 everywhere, so `.layer(shape(…))` covers the background: use `solid(c).mask(shape(…))`.
* `scrollX`, `scrollY` and `modulateScroll*` return `fract(st)`, so a scale meant for the unwrapped coordinate must come before them.
* `atan(0, 0)` returns NaN on some GPUs and poisons any `min` / `max` it reaches: nudge a point off the origin first.
* `kaleid` doesn't re-centre (it samples a wedge beside the top-left corner); `repeat(n, m)` keeps round things round only when `n = m`.
* Hydra shows no message for a shader that fails to compile: the output just goes black. `half` is a reserved word in GLSL ES 1.0.

## License

AGPL-3.0; see [LICENSE](LICENSE).
