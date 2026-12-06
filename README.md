# hydra-toaster

Effects from early video editing and effects systems, built for [Hydra](https://hydra.ojack.xyz) (hydra-synth 1.4.0) as **composable chain elements**. The systems include the NewTek Video Toaster, the Fairlight CVI, Grass Valley / Ampex / Quantel switchers and DVEs, and consumer video mixers. Every function is a native `src`, `coord`, `color`, `combine` or `combineCoord` that chains with Hydra's built-ins.

Sibling of [hydra-scan](https://github.com/echophon/hydra-scan) (scan-processor, beam and phosphor instruments) and [hydra-lzx](https://github.com/echophon/hydra-lzx) (LZX modular video operators).

## Use

```js
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.1.0/hydra-toaster.js')
```

Always load a **tagged** URL. jsDelivr and the browser cache branch URLs, so a branch URL can serve an older file. `loadScript` resolves even when the URL fails, so `hydraToaster.version` tells you what loaded.

| Function | Type | What it does |
|---|---|---|
| `b.matte(pattern, t=.5, soft=.05, invert=0, steps=0)` | combine | Turns any chain into a wipe pattern: its luma is when each pixel switches. The key goes into `b`'s alpha, so `a.layer(b.matte(p, t))` mixes exactly. Range-extended (Grass Valley US 5,283,652), so `t = 0` is all A and `t = 1` all B at any softness. `steps = 16` gives the Toaster's 16-level soft wipes. |
| `.mirror(x=.5, y=.5, h=1, v=0)` | coord | The Fairlight CVI mirror with a movable axis. `h` 1 keeps the left of `x`, −1 the right; `v` 1 keeps the top of `y` (Hydra's y is 0 at the top), −1 the bottom; 0 is off. |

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

## Design rules

* Every function is a native chain element and every argument is a plain float (or `() => …`).
* Function-valued `setFunction` defaults break compilation in hydra-synth 1.4, so all defaults are numbers.
* Out-of-range reads from `src(oN)` wrap around (measured); functions that move a picture must mask outside it themselves.
* Effects already possible with built-ins or the sibling packages get a recipe, not a new function.

## Plan

From the research shortlist (local only; `research/` is in `.gitignore`):

1. ✅ `.matte` — combine
2. ✅ `.mirror` — coord
3. `.wipe(b, t, shape, soft, angle, rep, cx, cy, border, …)` — combine: the Grass Valley pattern generator with borders
4. `.lumaLut(table, row, filter, poster, bw)` — color + texture: the ChromaF/X family
5. `.persp(rx, ry, rz, dist, x, y, s)` — coord, with `perspMatte` — src: flips, tumbles, fly-ins
6. `cellOrder(nx, ny, order, sub, seed)` — src: snake, spiral and block wipes, CVI Disintegrate
7. `slats(tex, bg, t, n, dir, mode)` — src: push, slide, squeeze, split, blinds
8. `pageTurn(tex, under, t, angle, radius, back)` — src
9. `.nam(b, mode, soft)` — combine: non-additive mix
10. `mosaic(tex, nx, ny, taps)` — src: tile-averaged mosaic
