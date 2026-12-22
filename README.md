# hydra-toaster

Analog and early-digital video instruments for [Hydra](https://hydra.ojack.xyz) (hydra-synth 1.4.0), built as **composable chain elements**: every function is a native `src`, `coord`, `color`, `combine` or `combineCoord` (plus a few chain methods) that chains with Hydra's built-ins. One file covers three families:

1. **[Editors and switchers](#1-editors-and-switchers)**: the NewTek Video Toaster, the Fairlight CVI, Grass Valley / Ampex / Quantel switchers and DVEs, consumer video mixers.
2. **[Scan processors](#2-scan-processors)**: Scanimate and Rutt-Etra, Trumbull's slit-scan, Whitney's differential dynamics, Laposky's oscillons, CRT phosphors, camera–monitor feedback, time displacement.
3. **[Modular operators](#3-modular-operators)**: Eurorack-style folds, oscillators, keys, logic, coordinates as signals, YIQ colour, line effects.

Since v0.6.0 this includes everything from [hydra-scan](https://github.com/echophon/hydra-scan) (v0.11.0) and [hydra-euro](https://github.com/echophon/hydra-euro) (v0.5.0). Sketches written for them run unchanged: load this file instead. `hydraScanimate` and `hydraEuro` are other names for `hydraToaster`.

## Use

```js
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
// a folded picture (3) drawn as Rutt-Etra lines (2), seen on a composite TV (1)
osc(6, .1, 1.2).modulate(noise(3, .1), .2).fold(2).out(o1)
ruttEtra(o1).colorize().out(o2)
composite(o2, 190, 1).out(o0)
```

Always load a **tagged** URL. jsDelivr and the browser cache branch URLs, so a branch URL can serve an older file. `loadScript` resolves even when the URL fails, so `hydraToaster.version` tells you what loaded.

The full reference (arguments, maths, costs, sources) is the comment block at the top of [`hydra-toaster.js`](hydra-toaster.js). The tables below are the overview. Functions that take `tex` read an output (`o0`–`o3`, `s0`–`s3`). Where a control matters per pixel there are two forms: `.op(x)` takes one value per frame, and `.opBy(cv, …)` takes a chain as a per-pixel control voltage.

## Which one?

Some functions overlap: one is a special case of the other. These pairs give the same picture (measured to within 1/255), so pick by what the other arguments add.

| This | equals | Difference |
|---|---|---|
| `.spin(a, z)` | `.persp(0, 0, a, 2, 0, 0, z)` | `spin` has a pivot; `persp` turns in 3-D |
| `.fold(f, p)` | `.foldChain(f, p, 1, 1)` | `foldChain` routes the phase per stage |
| `.iq(h, s)` | `.lumaHue(h, 0, s)` | `lumaHue` adds hue by brightness |
| `.lumaHueBy(cv, d, 0)` | `.procBy(cv, 0, 0, d, 0)` | `procBy` adds contrast, brightness and saturation |
| `.persist(prev, k)` | `.vidicon(prev, k, 0)` | `persist` decays per channel; `vidicon` also blurs |
| `.recurse(prev, k, 0)` | `.blend(prev, k)` | `recurse` settles in 8 bits and adapts to motion |
| `scanFilter(o, w, r, 0, 1, n)` | `scanEnhance(o, 0, r, 0, 0, 0, w, n)` | `scanFilter` picks edges; `scanEnhance` overdrives |
| `.waveshape(7, g)` | `.tube(g, .999)` | `tube` adds contrast and a soft ceiling |
| `.circleMap(0, w)` | `.wrapShift(-w)` | `circleMap` adds the coupling `K` |
| `a.wipe(b, t, shape, soft)` | `a.layer(b.matte(wipePattern(shape), t, soft))` | `wipe` adds a border; `matte` takes any pattern |

Close, but not the same:

* `.logic(b, 2)` takes the maximum per channel; `.nam(b)` keeps the whole brighter pixel, so hues never mix.
* `wrapSphere` is a flat-on globe you can place anywhere; `wrapSurface` shape 5 has perspective and turns on three axes.
* `.unwrap` / `.wrap` turn a picture to and from polar, and keep circles round. `.polar` converts a ramp's values, for `.remap`.
* `.key` cuts by brightness, `.matte` by arrival time (a wipe), and `.band` cuts and paints a flat colour.

## 1. Editors and switchers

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
| `wrapSurface(tex, bg, shape, size, amt, rx, ry, rz, phase, rep, light, dist)` | src | Cylinder, cone, torus, spiky sphere, waving sheet, sphere, ripple pond, scroll (rolls up: a transition), superellipsoid or star prism, ray-cast per pixel so the near side hides the far side. A fractional `shape` morphs between neighbours. |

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

## 2. Scan processors

### Scan processing (Scanimate, Rutt-Etra)

| Function | Type | What it does |
|---|---|---|
| `scanBeam(tex, lines, size, amp, kx, bx, ky, beam, gain)` | src | Forward-mapped raster: each scan line of `tex` is drawn along its deflected path as a Gaussian beam, and light adds. Folds glow, stretches open gaps, `size` → 0 collapses to a hot line. |
| `ruttEtra(tex, lines, depth, width, intensity, bright)` | src | Luminance lifts each scan line (the "Vasulka effect"); crossings add, and brightness follows 1 / beam speed. |
| `.band(th, soft, r, g, b)` | color | One colorizer slice: a soft-edged luma band → flat colour + alpha. |
| `.colorize(levels?, bg?)` | chain method | The Scanimate 5-level colorizer, a stack of `band` slices. |

### Optical slit-scan and streak

| Function | Type | What it does |
|---|---|---|
| `stargate(art, h, Hs, near, far, travel, phase, expo, vertical, smear, taps, fan, even, rays)` | src | The closed-form slit-scan exposure of the 2001 Stargate corridor: art flies out of a vanishing seam. Each pixel integrates its own footprint, so the vanishing point glows instead of aliasing. |
| `timeTunnel(art, R, near, far, travel, phase, expo, twist, spin, smear, taps, even, rays)` | src | The same exposure on a cylinder (Doctor Who, 1973 titles), with a log-spiral `twist`. In both, `even` and `rays` make a corridor from an ordinary picture: `even` spreads it through the depth, `rays` cuts it into rows of light. |
| `pathStreak(tex, K, zoom, rotate, panX, panY, fade, strobe, cx, cy)` | src | Any camera move during an open shutter: zoom, rotate and pan streaks, log-spiral vortices, or `strobe` discrete exposures (Marey's moving plate). |

### Whitney differential dynamics

Point *i* of *n* moves at *i*× the base rate; at `ratio = p/q` the points fall into *q* groups and just off it they curl into spirals. Output is white light: colour it with `.color()`.

| Function | Type | What it does |
|---|---|---|
| `whitney(n, ratio, radius, td, spot, glow, gain, expo, strobe, cx, cy)` | src | The polar field (Whitney's COLUMNBC). Cost depends on spot size, not `n`. |
| `arabesque(n, ratio, radius, span, mx, my, spot, glow, gain, expo, strobe, cx, cy)` | src | *Arabesque* (1975): points on a circle pushed sideways by `i·ratio`. |
| `whitneyBy(cv, n, ratio, depth, …)` · `arabesqueBy(cv, n, ratio, depth, …)` | src | Per-pixel ratio `ratio + depth·cv.r` from any chain: a canon laid out in space. |
| `whitneyData(…)` · `arabesqueData(…)` | src | r = light, g = mean point index, b = mean phase, for colouring by voice or driving `.timeMap`. |
| `.lightAlpha()` | color | Light → coverage, so a figure can be `.layer()`ed over a scene. |
| `hydraToaster.tonic(rate, Q, pull, offset)` | helper | A ratio that slows near every p/q so resonances hold. |

`gain ≤ 0` returns linear light instead of the film curve: sum voices first, then apply one display curve (`.phosphor`, `.persist`).

### Oscillograph beam (Laposky, Bute, harmonograph)

| Function | Type | What it does |
|---|---|---|
| `oscillon(fx, fy, phase, rot, size, damp, turns, …, n, beam, dwell, gain, cx, cy)` | src | One beam for Lissajous figures, harmonographs and Laposky's oscillons. Each segment adds the exact integral of a moving Gaussian, so turning points glow and jumps are faint. Read the arguments left to right and stop when you have what you need: `oscillon(3, 2)` is a Lissajous figure. Output is linear light. |
| `.phosphor(k, r, g, b)` | color | `1 − e^(−k·light·tint)`: the display curve for linear light. P1 green by default. |

### Phosphor persistence

Plain feedback (`.add(src(o0).color(k))`) stalls in 8 bits: k = 0.98 leaves a 25/255 haze forever. These add ±½ step of noise before the store, so trails reach black.

| Function | Type | What it does |
|---|---|---|
| `.persist(prev, kr, kg?, kb?, floor, dither)` | color | `prev·k + light` per frame, per channel. |
| `.hyperDecay(prev, tau, n, dither, enc, tauG, tauB, nG, nB)` | color | Power-law phosphor `(1 + t/τ)^(−n)`, fps-independent, with an encoded store for long faint tails. |
| `.afterglow(prev, 'P1' \| 'P4' \| 'P31' \| 'P39' \| 'P7', dither, tint)` | color | Measured phosphor data; P7 is the radar cascade (blue-white flash, yellow-green tail). |
| `.halo(tex, radius, amount, taps)` | color | CRT halation: a ring of light round every bright spot, with a dark moat inside. |
| `hydraToaster.keep(T10)` | helper | The per-frame keep factor for a 10 % time of `T10` seconds. |

### Camera–monitor feedback (Crutchfield 1984)

| Function | Type | What it does |
|---|---|---|
| `.spin(angle, zoom, cx, cy)` | coord | Aspect-correct rotate and zoom about a centre: use it in loops instead of `rotate()`, which shears on a wide canvas. |
| `monitor(tex, focus, taps, bezel)` | src | The camera's view of a screen: bilinear, Gaussian focus, black surround with a soft bezel. |
| `.vidicon(prev, lag, leak, sigma, dither)` | color | The camera tube's memory: lag, diffusion and rounding that reaches black. |
| `.tube(gamma, knee, contrast, bright, invert)` | color | The tube/monitor response, with a soft ceiling: the loop's nonlinearity as a control. |
| `.grain(amount, seed, mono)` | color | Zero-mean noise per pixel and frame: the noise floor that starts and unlocks loops. |

### Lattice dynamics

| Function | Type | What it does |
|---|---|---|
| `.diffuse(tex, D)` | color | `+ D·∇²tex`: couples a lattice; `D < 0` sharpens. |
| `.logistic(r, steps, luma)` · `.logisticBy(cv, r0, r1, steps, luma)` | color · combine | The map `x' = r·x·(1 − x)`. On a picture, a solarizer: `steps` adds folds, `luma` keeps the colours. In a loop, the period-doubling route to chaos. |
| `.circleMap(K, omega, steps, luma, wave)` · `.circleMapBy(cv, K0, K1, w0, w1, steps, luma, wave)` | color · combine | The circle map. On a picture, bands that wrap through the tones, with hard edges or (`wave` 1) smooth ones. In a loop, `gradient(0)` as `cv` lays out the Arnold tongues. |
| `columnHist(tex, K, sigma, gain, mode, grat)` | src | A histogram up each column. On video, a waveform monitor (luma, RGB overlay, RGB parade, or painted in the picture's colours); on a lattice, the bifurcation diagram of a map swept across x. |
| `hydraToaster.kick(every, hold)` · `hydraToaster.step(rate, warm)` | helpers | Seed a lattice, and gate its update to a legible pace. |

### Probes and colour coupling

| Function | Type | What it does |
|---|---|---|
| `.unwrap(cx, cy, r0, r1, turns)` · `.wrap(…)` | coord | Polar ↔ rectangular, aspect-correct. Between a pair, coord functions act in polar space. |
| `.crosstalk(rg, rb, gr, gb, br, bg)` | color | Off-diagonal colour coupling; the antisymmetric set turns the hue a little every pass of a loop. |

### Digital slit-scan and time displacement

| Function | Type | What it does |
|---|---|---|
| `timeHistory.record(o0, { frames, scale })` · `timeHistory.stop()` | helper | Keeps the last N frames of an output in a texture atlas. |
| `.timeMap(depth)` | chain method | The chain's red channel picks how long ago each pixel shows (0 = now, 1 = `depth` frames ago). |
| `.chrono(K, every, decay, dx, dy, mode)` | chain method | Chronophotography: K exposures from the history, plate, mean or lighten. |
| `.strip(prev, px, angle, pos, width)` | color | Strip camera / scanning slit: photo-finish, scanner and circular photo-finish pictures. |

`timeHistory`, `.timeMap` and `.chrono` need the regl instance (`window.hydraSynth.regl` in the editor). Everything else is plain `setFunction` GLSL and works in any Hydra embed.

## 3. Modular operators

### Waveshaping

| Function | Type | What it does |
|---|---|---|
| `.fold(freq, phase, spread)` · `.foldBy(cv, depth, freq, fm, spread)` | color · combine | The analog frequency doubler in closed form: n chained doublers = `freq` 2^(n−1), continuous in between. |
| `.foldChain(freq, phase, route, stages)` | color | 1–6 doubler stages with the phase routed (+ / − / off) before each one. |
| `.foldMix(B, stages, mode, centre)` | combine | Fold stages with chain B mixed in between them, so the fold boundaries follow the picture; out-of-range results fold back into range. |
| `.waveshape(mode, gain)` | color | Sine, antisine, exponential, logarithmic, trapezoid, antitrapezoid, asymmetric fold, curve. |
| `.wrapShift(shift, logic)` · `.wrapShiftBy(cv, shift, depth, logic)` | color · combine | The wrap-around value operator and its comparators, with AND / OR / XOR. |

### Oscillators, ramps and motion

| Function | Type | What it does |
|---|---|---|
| `scanOsc(freq, lines, lock, shape, fps)` | src | A beam-time VCO: free running, H-locked or V-locked to the raster, with the crawl exact. |
| `resetOsc(tex, freq, th, taps, shape, gate)` | src | An oscillator hard-synced by a picture: the wave restarts at every rising edge along each line. |
| `ramps(mirror, curve, angle, edge, x, y)` | src | H, V and angled ramps with a scroll generator's wrap, mirror and blank edges. |
| `hydraToaster.scrolls(mode, speed, depth)` | helper | Scroll-generator motion paths as per-frame `{ x, y }` functions. |
| `hydraToaster.accum(rate, wrap)` | helper | A per-frame integrator, so a speed that changes doesn't make the position jump. |

### Keys, logic and compositing

| Function | Type | What it does |
|---|---|---|
| `.key(th, gain, outline)` · `.keyBy(cv, th, gain, depth, outline)` | color · combine | A linear soft key into alpha; fill with `mask` / `layer`. |
| `.hv(mode, curve, pair)` | color | Analog logic on two of the chain's own channels (`pair` 0 r, g · 1 g, b · 2 r, b): `.toYIQ().hv(…, 1)` cuts shapes out of the chroma plane. |
| `.logic(other, mode)` | combine | The same between two chains: avg, AND (min), OR (max), XOR, biased difference, fixed mixes. |
| `.compose(B, mode, key)` | combine | All 12 Porter-Duff modes, keyed by luma or alpha. |
| `.bits(order, op, mask)` · `.alu(B, op)` | color · combine | A 3-bit digitizer with the bits reordered and masked; a 3-bit ALU between chains. |
| `.ribbons(lo, hi, rot, soft)` | color | 3-bit band coding: R / G / B = the band's bits, the window keyed into alpha. |
| `.dither(levels, size, mode)` | color | Ordered Bayer dither in screen pixels: 4×4, 8×8 or 2×2. |

### Coordinates as signals

| Function | Type | What it does |
|---|---|---|
| `.remap(coords, amount)` | combineCoord | Reads the chain at the absolute position given by another chain's (r, g): processed ramps patched into a shape's H/V inputs. |
| `.polar(dir, cx, cy)` | color | A ramp pair converted between cartesian and polar. |

### Colour

| Function | Type | What it does |
|---|---|---|
| `.toYIQ()` · `.fromYIQ()` · `.iq(turn, sat, di, dq)` | color | YIQ in and out; luma-exact hue rotation and saturation. |
| `.lumaHue(hue, spread, sat, colorize)` · `.lumaHueBy(cv, depth, spread, sat)` | color · combine | A luma-to-hue colorizer; the `By` twin sets the hue angle per pixel. |
| `.chromaKey(i0, q0, size, fringe)` · `.chromaKeyBy(cv, depth, size, fringe)` | color · combine | A chroma key in the IQ plane; the `By` twin moves the key colour per pixel. `hydraToaster.iqOf(r, g, b)` gives a colour's `[i, q]`. |
| `.procBy(cv, contrast, bright, hue, sat)` | combine | A proc amp whose controls are per-pixel voltages. |

### Line effects and warps

| Function | Type | What it does |
|---|---|---|
| `scanFilter(tex, width, depth, edge, dry, taps, vertical)` | src | A causal low-pass along the scan line: smear, edges, contour lines. |
| `scanEnhance(tex, enhance, ring, bias, smear, blowout, width, taps)` | src | An overdriven enhancer: peaking, drive, soft clip, streaking highlights. |
| `howlround(tex, zoom, decay, inject, drift, shift, taps, lines)` | src | Line-to-line feedback inside one frame: images fan out down the screen. |
| `phaser(tex, yPhase, iPhase, qPhase, yDisp, iDisp, qDisp, flip)` | src | A per-channel horizontal delay line in YIQ, each channel delayed by its own phase plus its own value; `flip` inverts channels before the delay. |
| `.lineScramble(mode, depth, decode, seed, lines)` · `.lineScrambleColor(…)` | coord · color | Pay-TV line scrambling (cut-and-rotate, shear, line delay) and its matching colour error. |
| `meshWarp(tex, disp, amount, res)` | src | A vertex-mesh warp: piecewise linear, with visible facets. |

## Helpers for editing

The scan and modular helpers are in their tables above.

Plain JS; each returns `() => number` (or a chain) for any argument, and steps once per frame however many arguments use it.

| Helper | What it does |
|---|---|
| `hydraToaster.tbar(dur, { curve, mode, hold, go })` | The Toaster's Auto: a T-bar 0 → 1 at its measured speeds (`'wipe'`, `'push'`, `'fade'`, `'cube'`, `'spin'`, `'sheep'` …) or in seconds. |
| `hydraToaster.glide(target, rate)` | The CVI's Glide: a linear slew towards a target. |
| `hydraToaster.gate(mode, a, b)` | 0 / 1 per frame: strobe, burst, shatter or beat. Freeze: `src(oN).blend(live, gate('strobe', 8)).out(oN)`. |
| `hydraToaster.counter(trigger, n, { once, pulse })` | Steps 0 … n − 1 on each trigger: `tileStore`'s tile index. |
| `hydraToaster.chroma(preset, { authentic })` | A ChromaF/X table built from Hydra built-ins (Fire, Nuke, Gold, Chrome, Fade to Neg, …: `chroma.list`), by name or number: `chroma('Fire')` is `chroma(25)`, and `chroma([25, 23].fast(0.5).smooth())` plays them in turn, plus `chroma.strip` and `chroma.tool` to build your own. The presets are reconstructions; the originals aren't in the released source. |

## Examples

[`examples/`](examples) holds 256 sketches. Paste one into the [Hydra editor](https://hydra.ojack.xyz); each loads the tagged library itself, with a header comment saying what each output shows. Most functions have three:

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
| `scanimate-logo` | lightbox artwork → forward raster → 5-level colorizer → glow |
| `stargate-streak` | a streaked title flying out of the Stargate corridor |
| `stargate-picture` | the Stargate and its rays made from an ordinary picture |
| `column-hist-scope` | a waveform monitor, in luma, RGB and the picture's own colours |
| `radar` | a P7 PPI display with the two-layer cascade phosphor |
| `oscillon-harmonograph` | the beam as a damped harmonograph |
| `fold-mix` | fold boundaries that follow a second picture |
| `hv-pair` | shapes cut out of the chroma plane |

**Flashing:** in our check no example flashed more than three times a second over a quarter of an output, a common photosensitivity limit. That check is approximate, not a certified test, and your own edits can go past the limit: a loop that inverts or subtracts its own last frame flips on every frame. Gate it with `hydraToaster.step(5)` or ease it in with `.blend`.

## Develop

```sh
node dev/serve.mjs          # http://localhost:8789/?ex=matte
```

Shows every example with its code over the picture, to edit and run as in the Hydra editor. The page needs a connection: Hydra and the code editor load from unpkg.

| Key | Action |
|---|---|
| Ctrl/Cmd+Shift+Enter | run all the code |
| Ctrl/Cmd+Enter | run the line, or the selection |
| Alt+Enter | run the block around the cursor |
| Ctrl/Cmd+S | save to `examples/` |
| Ctrl/Cmd+Shift+H | show or hide the code |
| Ctrl/Cmd+/ | comment or uncomment |
| Esc, then ←/→ | leave the editor, switch examples |

* Edits stay in the browser as a draft until you save or revert them. **Restart** reloads the page to clear feedback, and keeps your edits.
* A sketch's `loadScript` line names the published library, as in the online editor; this page loads your local `hydra-toaster.js` instead.
* Changes made in another editor load by themselves: a new `hydra-toaster.js` re-runs the sketch, and a changed example reloads (never over unsaved edits).
* The four outputs show as quads: o0 top-left, o2 top-right, o1 bottom-left, o3 bottom-right.

## Design rules

* Every function is a native chain element and every argument is a plain number (or `() => …`). Function-valued `setFunction` defaults break compilation in hydra-synth 1.4.
* Effects already possible with built-ins or another function here get a recipe in the examples, not a new function.
* **Combine functions get no coordinates**: Hydra passes only `_c0`, `_c1`. `gl_FragCoord.xy / resolution` equals `_st` (y 0 at the top), so screen-space edges use that, and coord functions after a combine move the pictures but not the edge.
* Outputs are read with **nearest-texel** sampling, and out-of-range reads of `src(oN)` wrap: functions that move a picture mask outside it themselves.
* An output is both a picture and a variable: an output written and read by different lines in one sketch is a feedback loop.
* `shape()` has alpha 1 everywhere, so `.layer(shape(…))` covers the background: use `solid(c).mask(shape(…))`.
* `scrollX`, `scrollY` and `modulateScroll*` return `fract(st)`, so a scale meant for the unwrapped coordinate must come before them.
* `atan(0, 0)` returns NaN on some GPUs and poisons any `min` / `max` it reaches: nudge a point off the origin first.
* `kaleid` doesn't re-centre (it samples a wedge beside the top-left corner); `repeat(n, m)` keeps round things round only when `n = m`.
* Hydra shows no message for a shader that fails to compile: the output just goes black. `half` is a reserved word in GLSL ES 1.0.
* Light sources return **linear light** with alpha 1: apply one display curve at the end (`.phosphor`, `.persist`, `.afterglow`), and use `.lightAlpha()` before `.layer()`.
* Feedback that should fade to black uses stochastic rounding (`dither`), because 8-bit outputs stall otherwise.
* Examples read as Hydra: plain chains, arrays (`[1, 2, 4].fast(0.5)`) for sequences, `[0, 1].fast(0.5).smooth(0.8)` for a fader that rests at each end, `src(oN)` to reuse a picture.
* Examples run at a legible pace at 60 fps: lattices are gated with `hydraToaster.step` and coupled, and flicker is measured.
* `combine` inputs can't be omitted, and combine functions take a chain, not a number: `.mult(0.5)` throws; use `.color(.5, .5, .5)`.
* `add()` sums alpha too: pass 0 as `color()`'s alpha when adding into a key.
* `compose` outputs premultiplied colour over black. Hard alpha keys recompose cleanly in feedback; luma keys re-key by brightness each pass. `ribbons` codes every pixel and marks its window only in alpha, so composite it with `layer()`.
* Gain inside a loop compounds: keep `scanEnhance`'s (1 + ring)·(1 − new input) and `howlround`'s total gain below 1, and clip with a max (`.logic(…, 2)`) rather than `.add()`.
* Ordered dither freezes in feedback (a fixed threshold can't fade a pixel): dither after the loop, not inside it.
* `() => time * speed()` jumps whenever `speed` changes; integrate it with `hydraToaster.accum`.

## License

AGPL-3.0; see [LICENSE](LICENSE).
