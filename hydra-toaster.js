/*!
 * hydra-toaster.js — effects from early video editors (NewTek Video Toaster, Fairlight CVI,
 * Grass Valley / Ampex / Quantel switchers and DVEs) for Hydra
 * https://hydra.ojack.xyz  (tested against hydra-synth 1.4.0, WebGL1/regl)
 *
 * Every function is a native Hydra chain element (coord / color / combine / src), so it
 * composes with osc, noise, shape, gradient, modulate*, mult, add, layer and out.
 *
 * ─── Transitions ─────────────────────────────────────────────────────────────
 *   <b>.matte(pattern, t, soft, invert, steps)                   combine
 *       Turns any chain into a wipe pattern, the way the Toaster's wipes were key pictures.
 *       The pattern's luma (clamped to 0…1) is the time at which each pixel switches:
 *       dark pixels switch first, light ones last. The resulting key goes into the ALPHA of
 *       the chain it is called on, so Hydra's own layer() does the mix:
 *           a.layer(b.matte(pattern, t, soft))     t 0 = all A · t 1 = all B
 *       t is range-extended (Grass Valley US 5,283,652): t·(1 + 2·soft) − soft, so t = 0
 *       and t = 1 are clean at any softness, with no fringe at either end.
 *         soft    edge width in pattern units (0.001 = hard, 0.3 = a slow dissolve-like edge)
 *         invert  1 reverses the order (light first)
 *         steps   > 1 quantises the key into that many levels (16 = the Toaster's soft wipes)
 *       Any chain is a pattern: gradient().r() (bar wipe), shape() (iris), noise() (organic),
 *       voronoi(), osc(), src(s0) (a luma wipe from a picture), hydra-euro's .hv / .polar.
 *       Because only alpha changes, layer() mixes exactly; mask() would darken instead.
 *
 *   <a>.wipe(b, t, shape, soft, angle, rep, cx, cy, border, br, bg, bb)   combine
 *       The broadcast pattern wipe (Grass Valley wipe solid, US 4,805,022 / 5,283,652):
 *       B replaces A where the pattern is below t, with the pattern normalised over nine screen
 *       points so t 0 → 1 always runs exactly edge to edge.
 *         shape   0 bar · 1 box · 2 diamond · 3 circle · 4 clock · 5 star · 6 cross ·
 *                 7 barn door · 8 vee · 9 triangle · 10 pentagon · 11 hexagon · 12 heart ·
 *                 13 keyhole · 14 eye · 15 rounded box · 16 sweep · 17 fan
 *                 (sweep and fan turn about cx, cy: on an edge or corner they are SMPTE's
 *                 single sweeps and fans; their cut always points away from the screen centre)
 *         angle   rotation (radians) · rep > 1 repeats the pattern in cells ·
 *         cx, cy  pattern centre · border > 0 a coloured band (br, bg, bb) on the edge
 *       The pattern is in screen space (combines get no coordinates), so coord functions after
 *       .wipe() move both pictures but not the edge; for a warped edge use .matte on a warped
 *       pattern chain, which wipePattern gives you.
 *   wipePattern(shape, angle, rep, cx, cy)                       src
 *       .wipe's pattern generator on its own: grey = when each pixel switches, normalised the
 *       same way, for .matte. Being a chain, the edge can now be warped and combined, as a
 *       switcher's pattern modulator did (Grass Valley DD10):
 *           a.layer(b.matte(wipePattern(12).modulateScrollX(osc(30, 0, 0), 0.03), t, 0.01))
 *       modulate* = a rippled edge (osc speed 0 = "Lock") · .mult(p2) = MIX · .nam(p2) = NAM ·
 *       .mirror = double sweeps, saloon doors, box variants.
 *   <a>.nam(b, mode, soft)                                       combine
 *       Non-additive mix (video mixers' NAM): the whole pixel of the brighter (mode 0) or
 *       darker (mode 1) source wins, so hues never blend (unlike a per-channel max).
 *       soft > 0 blends over a luma difference of ±soft.
 *   cellOrder(nx, ny, order, sub, seed)                          src
 *       Grey arrival time per cell, a pattern for .matte: order 0 random · 1 snake ·
 *       2 raster · 3 diagonal · 4 clockwise spiral inward · 5 waterfall (columns fall in
 *       turn, SMPTE 350) · 6 column snake. Outward spiral: .matte(…, invert 1). sub 1 adds an in-cell bar so the
 *       wipe runs continuously through each cell (SMPTE matrix wipes, CVI Disintegrate).
 *
 * ─── Moves (DVE) ────────────────────────────────────────────────────────────
 *   <chain>.persp(rx, ry, rz, dist, x, y, s)                     coord
 *       A flat 3-D plane DVE (Ampex ADO-style inverse projection): rotate the picture
 *       about x/y/z (radians), with perspective dist (focal length in screen heights;
 *       small = strong), offset x, y and scale s. Identity at the defaults.
 *       Outside the plane Hydra's outputs wrap, so key it with perspMatte:
 *           bg.layer(pic.persp(…).mask(perspMatte(…)))
 *   perspMatte(rx, ry, rz, dist, x, y, s, side)                  src
 *       White where the plane of .persp(same args) is visible: side 0 front face ·
 *       1 back face · 2 both. Flip to another source: layer a second picture keyed with side 1.
 *   <chain>.cubeFace(face, rx, ry, rz, dist, x, y, s, depth)     coord
 *   cubeMatte(face, rx, ry, rz, dist, x, y, s, depth)            src
 *       The Toaster Cube: a box (screen-shaped faces, depth × width deep) rotated about its
 *       centre. cubeFace maps a picture onto one face; cubeMatte is white where that face is
 *       visible (face −1 = the whole silhouette). Faces 0 front · 1 right · 2 back · 3 left ·
 *       4 top · 5 bottom. At rest face 0 fills the screen like .persp's identity.
 *       Front-facing faces never overlap, so layer one chain per face in any order:
 *           bg.layer(A.cubeFace(0, …P).mask(cubeMatte(0, …P))).layer(B.cubeFace(1, …P).mask(cubeMatte(1, …P)))
 *       ry 0 → π/2 turns face 1 (right) to the front.
 *   wrapSphere(tex, bg, radius, spin, tilt, light, cx, cy, rep)  src
 *       A Mirage-style globe: the output tex wrapped once round a sphere (equirectangular),
 *       over the chain bg. spin turns it about its vertical axis, tilt towards the viewer
 *       (radians); light 0 flat → 1 fully shaded from the upper left; rep wraps it rep times
 *       around. The picture's centre faces the viewer at spin 0.
 *   wrapSurface(tex, bg, shape, size, amt, rx, ry, rz, phase, rep, light, dist)  src
 *       More Mirage shapes, ray-cast per pixel (each pixel steps along its ray to the surface),
 *       so the near side hides the far side as the Mirage's Z-buffer did:
 *         shape 0 cylinder (radius size, half-height amt) · 1 cone (apex up) · 2 torus (ring
 *         radius size, tube radius amt) · 3 spiky sphere (spike height amt) · 4 waving sheet
 *         (half-height size, wave height amt, rep waves across)
 *       rx, ry, rz turn the shape (radians, as persp); phase slides the texture round it (on the
 *       sheet: moves the wave); rep wraps it rep times around; light 0 flat → 1 shaded; dist =
 *       camera distance in screen heights (smaller = stronger perspective). Sizes in screen
 *       heights. Cost: up to 80 distance steps a pixel inside the shape's bounding sphere.
 *   composite(tex, cycles, mode, smear, lines, crawl, tint, sat)  src
 *       NTSC composite round trip: tex encoded as Y + I cos θ + Q sin θ at 4 × subcarrier (the
 *       Toaster's sampling) and decoded again as a TV does, with its artefacts:
 *         cycles  subcarrier cycles across the width (190 ≈ the real ratio)
 *         mode    0 notch: soft luma, rainbow cross-colour on fine detail · 1 raw: sharp luma,
 *                 a dot pattern over saturated colour · 2 comb (one line): sharp and clean,
 *                 dots only on horizontal colour edges
 *         smear   chroma filter length 1, 2 or 3 cycles (colour bleeds past edges)
 *         lines   scan lines (the subcarrier flips phase each line)
 *         crawl   1 flips it each frame too, so the dots crawl · 0 holds them still
 *         tint    decoder hue error (radians: the TV's hue knob) · sat  decoder colour gain
 *       Reads its neighbours, so it is a src of an output: composite(o0).out(o1). ≤ 20 reads.
 *   slats(tex, bg, t, n, dir, mode)                              src
 *       Segmented moves (Toaster/Videonics/Panasonic squeeze, push, split, blinds): the
 *       picture tex (o0–o3, s0–s3) moves off within n slats, revealing the chain bg.
 *         dir 0 horizontal · 1 vertical
 *         mode 0 squeeze to the slat start · 1 push off · 2 split from the centre ·
 *              3 squeeze to the centre (letterbox)
 *   pageTurn(tex, under, t, angle, radius, back)                 src
 *       A page turn on a cylinder (Sony EP 0 186 206; Microtime US 5,053,762): tex curls off
 *       towards the direction angle (radians; the default 0.6 peels from the bottom-right
 *       corner), revealing the chain under, with a contact shadow.
 *         radius   curl radius in screen heights · back 0 a light solid back ·
 *                  1 the picture seen through the paper
 *   mosaic(tex, nx, ny, taps)                                    src
 *       Tile-averaged mosaic (the Toaster's "average of all the colors"): each of nx × ny
 *       tiles is the mean of taps × taps samples (taps ≤ 8). Built-in pixelate takes one
 *       sample per tile.
 *
 * ─── Framestores (feedback: read an output back as prev) ───────────────────
 *   <live>.recurse(prev, k, adapt, mode)                         combine
 *       The Quantel recursive framestore (US 4,163,249): keeps k of the stored picture prev
 *       each frame, less (mode 0) or more (mode 1) where live and prev differ by more than
 *       about 1/adapt. Mode 0 averages still areas and keeps moving ones live (noise
 *       reduction); mode 1 leaves trails only behind what moves. adapt 0 = plain recursion.
 *       Every step moves at least 1/255, so 8-bit outputs settle instead of stalling.
 *           src(s0).recurse(src(o1)).out(o1)
 *       adapt must sit above the noise, or the noise itself counts as motion. "Disappear when
 *       stationary": live.diff(src(oN)) against a slow average live.recurse(src(oN), .97, 0).
 *   <live>.keyTrail(prev, clip, soft, mode)                      combine
 *       The Toaster's Trail on WHT / BLK: live is written over the stored picture prev only
 *       where its luma is above clip (mode 0, WHT) or below it (mode 1, BLK), with no clear,
 *       so the trail stays until something is written over it. soft = key edge width.
 *           src(s0).keyTrail(src(o1), 0.6).out(o1)
 *       Decay Trails = .recurse(prev, k, 0). The card updated once per colour frame: put the
 *       result through src(oN).blend(…, hydraToaster.gate('strobe', 4)) for that 15 Hz step.
 *   tileStore(tex, prev, n, idx)                                 src
 *       The Panasonic WJ-MX50 Multi: writes the output tex, shrunk, into tile idx of an n × n
 *       grid (row by row from the top left) and keeps the chain prev everywhere else; idx −1
 *       writes nothing. Drive idx with hydraToaster.counter:
 *           tileStore(o3, src(o0), 3, hydraToaster.counter(hydraToaster.gate('strobe', 30), 9)).out(o0)
 *
 * ─── Colour ─────────────────────────────────────────────────────────────────
 *   <chain>.lumaLut(table, row, filter, poster, bw, blur, comp)  color
 *       ChromaF/X: recolour by luma through a table, which is any Hydra output
 *       (x = level dark → bright, y = table row, top → bottom; the Toaster's had 120 rows).
 *         row     which row (0…1; animate it to cycle) · filter 1 uses the screen row instead,
 *                 offset by row (the Toaster's Filter mode)
 *         poster  > 1 quantises into that many bands, each read at its centre (Sharp)
 *         bw      1 the B&W button: the table colour replaces the picture (1 read) ·
 *                 0 the Color button: the composite signal is looked up, four samples
 *                 (Y ∓ I, Y ∓ Q) through the same table, then decoded, so output chroma ≈ table
 *                 chroma + (slope of the table's luma) × input chroma. A normal table passes
 *                 the picture through; a negative table also flips its hue (4 reads)
 *         blur    1 averages ±1/96 along the table (the Blurred posterization), 3× the reads
 *         comp    1 reads levels on the Toaster's 96-column axis (legal luma = columns 19.5–84),
 *                 so Color mode reaches the table's sub-black and super-white ends
 *       Tables: hydraToaster.chroma(name) builds the ChromaF/X presets from built-ins.
 * ─── Parameter helpers (plain JS, for arguments: they return () => number) ──
 *   hydraToaster.glide(target, rate)
 *       The Fairlight CVI's Glide: follows target (a number or a function) at most rate
 *       units per second (also a number or a function), a linear slew, so jumps become
 *       constant-speed moves. rate 0 follows instantly.
 *   hydraToaster.gate(mode, a, b)  → 0 or 1 per frame (frames, as the CVI counted fields)
 *       'strobe' a = N         1 on every Nth frame (freeze: src(oN).blend(live, gate))
 *       'burst'  a = on, b = off   1 for a frames, then 0 for b frames
 *       'shatter' a = rate     flips 0 ↔ 1 every 1/rate frames (1 = every frame; for .matte invert)
 *       'beat'   a = threshold, b = fft bin   1 on the frame the audio level rises past a
 *   hydraToaster.tbar(dur, { curve, mode, hold, go })  → T-bar position 0 … 1
 *       The Toaster's Auto button. dur is a Toaster Medium speed (NT-Toaster's measured
 *       Switcher 2.0 durations, in fields at 59.94 Hz): 'wipe' 49 · 'push' 54 · 'fade' 64 ·
 *       'trj' 88 · 'fire' 113 · 'shatter' 158 · 'cube' 213 · 'spin' 372 · 'sheep' 670;
 *       or a number of seconds.
 *         curve 's' (default; the 2.0 S-curve, 3t² − 2t³) · 'linear'
 *         mode  'pingpong' (default) · 'loop' (jump back to 0) · 'once'
 *         hold  seconds held at each end (default 1)
 *         go    a function (e.g. gate('beat', …)): each rising edge runs the bar to the
 *               other end, like pressing Auto; mode is then ignored
 *   hydraToaster.counter(trigger, n, { once, pulse })  → 0 … n − 1, or −1
 *       Steps on each frame trigger() is truthy (e.g. a gate) and wraps at n; holds between
 *       triggers. once: stops at −1 after n (the WJ-MX50's ONCE) · pulse: −1 except on trigger
 *       frames, so tileStore grabs one still per trigger instead of a live tile.
 *   hydraToaster.chroma(name, { authentic })  → an unrendered table chain for .lumaLut
 *       ChromaF/X tables built from Hydra built-ins: render one, then look it up:
 *           hydraToaster.chroma('fire').out(o3); src(s0).lumaLut(o3, () => (time * 0.1) % 1)
 *       Presets (the manual's names; contents reconstructed, since the originals were data files
 *       the released source doesn't include): chroma.list. Spaces and punctuation are ignored
 *       ('Fade to Neg' = 'fadetoneg'). authentic lays the strip on the Toaster's 96-column axis,
 *       for lumaLut comp 1. Builders for your own: chroma.strip (normal, negative, spread(...colours),
 *       spectrum(n), snow(cols), poster(S, n)) and chroma.tool (vspread(top, bot), shift(S, dir),
 *       nuke(S, dir), vspectrum(n, dir), vposter(() => S, steps)), following LUT4.a: Shift wraps
 *       one full turn down the table, Nuke runs the strip and its mirror image twice as fast.
 *       All five are safe to use in several places: their state steps once per frame.
 *
 * ─── Coordinates ────────────────────────────────────────────────────────────
 *   <chain>.mirror(x, y, h, v)                                   coord
 *       The Fairlight CVI's mirror, with a movable axis (Hydra's kaleid is polar only).
 *         h  1 keeps the left of the axis x and reflects it onto the right · −1 keeps the
 *            right · 0 off
 *         v  1 keeps the top of the axis y (Hydra's _st.y is 0 at the top) · −1 the bottom ·
 *            0 off
 *       Order matters as for any coord function: src(s0).mirror().scale(z) mirrors in the
 *       source's space; src(s0).scale(z).mirror() mirrors on screen.
 *
 * Load in the editor (served by jsDelivr from a tagged GitHub release):
 *   await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')
 * loadScript resolves even when the URL fails to load, so check that
 * `hydraToaster.version` exists afterwards.
 */
;(() => {
  const NAME = 'hydra-toaster'
  const VERSION = '0.5.0'
  const fail = (msg) => { throw new Error(`${NAME}: ${msg}`) }

  const G = window
  if (typeof G.setFunction !== 'function' || typeof G.osc !== 'function') {
    fail('Hydra globals not found (setFunction/osc). Load this inside the Hydra editor or a makeGlobal embed.')
  }
  // NB (hydra-synth 1.4): function-valued *defaults* in setFunction break compilation, so every
  // default here is a plain number (or an output for sampler2D inputs).
  const H = G.hydraSynth || G._hydra
  const out0 = (H && H.o && H.o[0]) || G.o0
  const LUMA = 'vec3(0.299, 0.587, 0.114)'

  // ─── matte ────────────────────────────────────────────────────────────────
  setFunction({
    name: 'matte',
    type: 'combine',
    inputs: [
      { type: 'float', name: 't', default: 0.5 },
      { type: 'float', name: 'soft', default: 0.05 },
      { type: 'float', name: 'invert', default: 0 },
      { type: 'float', name: 'steps', default: 0 },
    ],
    glsl: `
      float p = clamp(dot(_c1.rgb, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
      if (invert > 0.5) p = 1.0 - p;
      float w = max(soft, 1e-4);
      float tt = t * (1.0 + 2.0 * w) - w;             // range extension: clean at t = 0 and 1
      float k = clamp((tt - p) / w + 0.5, 0.0, 1.0);
      if (steps > 1.5) k = floor(k * (steps - 1.0) + 0.5) / (steps - 1.0);
      return vec4(_c0.rgb, _c0.a * k);`,
  })

  // ─── mirror (Fairlight CVI) ───────────────────────────────────────────────
  setFunction({
    name: 'mirror',
    type: 'coord',
    inputs: [
      { type: 'float', name: 'x', default: 0.5 },
      { type: 'float', name: 'y', default: 0.5 },
      { type: 'float', name: 'h', default: 1 },
      { type: 'float', name: 'v', default: 0 },
    ],
    glsl: `
      vec2 st = _st;
      if (h > 0.5) st.x = x - abs(st.x - x);
      else if (h < -0.5) st.x = x + abs(st.x - x);
      if (v > 0.5) st.y = y - abs(st.y - y);
      else if (v < -0.5) st.y = y + abs(st.y - y);
      return st;`,
  })

  // ─── wipe / wipePattern (Grass Valley wipe solid) ─────────────────────────
  // Shared body: from screen position `st` to the normalised pattern `pn` (0 … 1, the time each
  // pixel switches). Each shape is a gauge function (the scale at which the shape's outline reaches
  // this pixel), so its level sets are scaled copies of the shape: unions are min, intersections max.
  // Sweep and fan are angles about (cx, cy), measured from the direction towards the screen centre,
  // so their cut always points off-screen.
  const WIPE_IN = [
    { type: 'float', name: 'shape', default: 0 },
    { type: 'float', name: 'angle', default: 0 },
    { type: 'float', name: 'rep', default: 1 },
    { type: 'float', name: 'cx', default: 0.5 },
    { type: 'float', name: 'cy', default: 0.5 },
  ]
  const WIPE_SOLID = `
      float ar = resolution.x / resolution.y;
      float ca = cos(angle), sa = sin(angle);
      vec2 c = vec2(cx, cy);
      bool rp = rep > 1.0;
      bool ang = shape > 15.5;                          // sweep, fan: angular, normalised without the pivot
      vec2 dc = (vec2(0.5) - c) * vec2(ar, 1.0);
      dc = vec2(ca * dc.x + sa * dc.y, -sa * dc.x + ca * dc.y);
      vec2 dr = (rp || dot(dc, dc) < 1e-6) ? vec2(0.0, 1.0) : normalize(dc);
      float vmin = 1e9, vmax = -1e9, v = 0.0;
      for (int i = 0; i < 10; i++) {
        vec2 p;
        if (i == 9) {                                   // this pixel
          p = (st - c) * vec2(ar, 1.0);
          p = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y);
          if (rp) p = fract(p * rep + 0.5) - 0.5;
        } else {                                        // nine normalisation points (US 5,283,652)
          vec2 q = i == 0 ? (rp ? vec2(0.5) : clamp(c, 0.0, 1.0)) : i == 1 ? vec2(0.0, 0.0)
                 : i == 2 ? vec2(1.0, 0.0) : i == 3 ? vec2(0.0, 1.0) : i == 4 ? vec2(1.0, 1.0)
                 : i == 5 ? vec2(0.5, 0.0) : i == 6 ? vec2(0.5, 1.0) : i == 7 ? vec2(0.0, 0.5) : vec2(1.0, 0.5);
          if (rp) p = q - 0.5;                          // one cell, local -0.5 … 0.5
          else { p = (q - c) * vec2(ar, 1.0); p = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y); }
        }
        if (dot(p, p) < 1e-12) p.x = 1e-6;              // atan(0, 0) is undefined in GLSL (NaN poisons min/max)
        vec2 a = abs(p);
        vec2 u = vec2(p.x, -p.y);                       // y up, for the shapes with a top and bottom
        float w;
        if (shape < 0.5)       w = p.x;                                   // bar
        else if (shape < 1.5)  w = max(a.x, a.y);                         // box
        else if (shape < 2.5)  w = a.x + a.y;                             // diamond
        else if (shape < 3.5)  w = length(p);                             // circle
        else if (shape < 4.5)  w = fract(atan(p.x, -p.y) / 6.2831853);   // clock: 12 o'clock, clockwise
        else if (shape < 5.5)  w = length(p) * (1.0 - 0.45 * cos(5.0 * atan(p.x, -p.y)));  // star
        else if (shape < 6.5)  w = min(a.x, a.y);                         // cross
        else if (shape < 7.5)  w = a.x;                                   // barn door
        else if (shape < 8.5)  w = p.y + a.x;                             // vee
        else if (shape < 11.5) {                                          // triangle, pentagon, hexagon
          float r = 6.2831853 / (shape < 9.5 ? 3.0 : shape < 10.5 ? 5.0 : 6.0);
          float an = atan(p.x, -p.y);                                     // a vertex at 12 o'clock
          w = length(p) * cos(an - (floor(an / r) + 0.5) * r);
        } else if (shape < 12.5) {                                        // heart: diamond ∪ two discs
          float pp = dot(u, u);                                           // origin 0.1 above the diamond centre
          float gd = max((abs(u.x) + u.y) / 0.9, (abs(u.x) - u.y) / 1.1);
          float b1 = dot(u, vec2(0.5, 0.4)), b2 = dot(u, vec2(-0.5, 0.4));
          float g1 = (-b1 + sqrt(b1 * b1 + 0.09 * pp)) / 0.09;           // disc gauge: r² − |c|² = 0.09
          float g2 = (-b2 + sqrt(b2 * b2 + 0.09 * pp)) / 0.09;
          w = min(gd, min(g1, g2));
        } else if (shape < 13.5) {                                        // keyhole: disc ∪ trapezoid
          float b = 0.3 * u.y;
          float gc = (-b + sqrt(b * b + 0.0325 * dot(u, u))) / 0.0325;
          float gt = max(max(u.y / 0.3, -u.y / 0.7), (abs(u.x) + 0.2 * u.y) / 0.18);
          w = min(gc, gt);
        } else if (shape < 14.5) {                                        // eye: two discs intersected
          w = (0.6 * a.y + sqrt(0.36 * p.y * p.y + 0.64 * dot(p, p))) / 0.64;
        } else if (shape < 15.5) {                                        // rounded box (superellipse)
          vec2 a2 = a * a;
          w = sqrt(sqrt(dot(a2, a2)));
        } else {                                                          // 16 sweep · 17 fan
          w = atan(dr.x * p.y - dr.y * p.x, dot(dr, p));
          if (shape > 16.5) w = abs(w);
        }
        if (i == 9) v = w;
        else if (!(ang && dot(p, p) < 1e-10)) { vmin = min(vmin, w); vmax = max(vmax, w); }
      }
      float pn = (shape > 3.5 && shape < 4.5) ? v : clamp((v - vmin) / max(vmax - vmin, 1e-4), 0.0, 1.0);`
  setFunction({
    name: 'wipe',
    type: 'combine',
    inputs: [
      { type: 'float', name: 't', default: 0.5 },
      WIPE_IN[0],
      { type: 'float', name: 'soft', default: 0.02 },
      WIPE_IN[1], WIPE_IN[2], WIPE_IN[3], WIPE_IN[4],
      { type: 'float', name: 'border', default: 0 },
      { type: 'float', name: 'br', default: 1 },
      { type: 'float', name: 'bg', default: 1 },
      { type: 'float', name: 'bb', default: 1 },
    ],
    glsl: `
      vec2 st = gl_FragCoord.xy / resolution.xy;          // combines get no _st; this equals it (y 0 at top)` + WIPE_SOLID + `
      float w = max(soft, 1e-4);
      float bw = max(border, 0.0);
      float tt = t * (1.0 + 2.0 * w + bw) - w;          // range extension incl. the border band
      float kB = clamp((tt - bw - pn) / w + 0.5, 0.0, 1.0);
      float kE = clamp((tt - pn) / w + 0.5, 0.0, 1.0) * step(1e-5, bw);
      vec3 o = mix(_c0.rgb, vec3(br, bg, bb), kE);
      o = mix(o, _c1.rgb, kB);
      return vec4(o, mix(_c0.a, _c1.a, kB));`,
  })
  setFunction({
    name: 'wipePattern',
    type: 'src',
    inputs: WIPE_IN,
    glsl: `
      vec2 st = _st;` + WIPE_SOLID + `
      return vec4(vec3(pn), 1.0);`,
  })

  // ─── nam (non-additive mix) ───────────────────────────────────────────────
  setFunction({
    name: 'nam',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'mode', default: 0 },
      { type: 'float', name: 'soft', default: 0 },
    ],
    glsl: `
      float la = dot(_c0.rgb, ${LUMA}), lb = dot(_c1.rgb, ${LUMA});
      float d = mode < 0.5 ? lb - la : la - lb;
      float k = soft > 0.0 ? smoothstep(-soft, soft, d) : step(0.0, d);
      return mix(_c0, _c1, k);`,
  })

  // ─── cellOrder (matrix / random-block wipe patterns) ──────────────────────
  setFunction({
    name: 'cellOrder',
    type: 'src',
    inputs: [
      { type: 'float', name: 'nx', default: 8 },
      { type: 'float', name: 'ny', default: 6 },
      { type: 'float', name: 'order', default: 0 },
      { type: 'float', name: 'sub', default: 1 },
      { type: 'float', name: 'seed', default: 0 },
    ],
    glsl: `
      vec2 g = max(floor(vec2(nx, ny)), 1.0);
      vec2 cell = min(floor(_st * g), g - 1.0);
      vec2 loc = fract(_st * g);
      float N = g.x * g.y, idx = 0.0, along = loc.x;
      if (order < 0.5) {                                // random
        idx = floor(fract(sin(dot(cell + seed * vec2(17.13, 3.71), vec2(12.9898, 78.233))) * 43758.5453) * N);
        along = 0.5;
      } else if (order < 1.5) {                         // snake (boustrophedon)
        bool odd = mod(cell.y, 2.0) > 0.5;
        idx = cell.y * g.x + (odd ? g.x - 1.0 - cell.x : cell.x);
        along = odd ? 1.0 - loc.x : loc.x;
      } else if (order < 2.5) {                         // raster
        idx = cell.y * g.x + cell.x;
      } else if (order < 3.5) {                         // diagonal: one step per cell diagonal
        N = g.x + g.y - 1.0;
        idx = cell.x + cell.y;
        along = 0.5 * (loc.x + loc.y);
      } else if (order > 4.5 && order < 5.5) {          // waterfall (SMPTE 350): columns fall in turn,
        N = 2.0 * (g.x - 1.0) + g.y;                    // each two rows behind the one to its left
        idx = 2.0 * cell.x + cell.y;
        along = loc.y;
      } else if (order > 5.5) {                         // column snake: down, up, down …
        bool odd = mod(cell.x, 2.0) > 0.5;
        idx = cell.x * g.y + (odd ? g.y - 1.0 - cell.y : cell.y);
        along = odd ? 1.0 - loc.y : loc.y;
      } else {                                          // clockwise spiral inward
        float r = min(min(cell.x, cell.y), min(g.x - 1.0 - cell.x, g.y - 1.0 - cell.y));
        float w = g.x - 2.0 * r, h = g.y - 2.0 * r;
        float lx = cell.x - r, ly = cell.y - r, pos;
        if (ly < 0.5)          { pos = lx;                                  along = loc.x; }
        else if (lx > w - 1.5) { pos = (w - 1.0) + ly;                      along = loc.y; }
        else if (ly > h - 1.5) { pos = 2.0 * (w - 1.0) + (h - 1.0) - lx;    along = 1.0 - loc.x; }
        else                   { pos = 2.0 * (w - 1.0) + 2.0 * (h - 1.0) - ly; along = 1.0 - loc.y; }
        idx = (N - w * h) + pos;
      }
      float v = (idx + (sub > 0.5 ? along : 0.5)) / N;
      return vec4(vec3(v), 1.0);`,
  })

  // ─── persp / perspMatte (3-D plane DVE) ───────────────────────────────────
  const PERSP_IN = [
    { type: 'float', name: 'rx', default: 0 },
    { type: 'float', name: 'ry', default: 0 },
    { type: 'float', name: 'rz', default: 0 },
    { type: 'float', name: 'dist', default: 2 },
    { type: 'float', name: 'x', default: 0 },
    { type: 'float', name: 'y', default: 0 },
    { type: 'float', name: 's', default: 1 },
  ]
  // Eye at the origin, screen at z = dist (in screen heights). The plane starts at z = dist filling
  // the screen, is rotated R = Rz·Ry·Rx and offset; each pixel's ray is intersected with it.
  const PERSP = `
      float ar = resolution.x / resolution.y;
      float f = max(dist, 0.05);
      vec3 d = vec3((_st - 0.5) * vec2(ar, 1.0), f);
      float c1 = cos(rx), s1 = sin(rx), c2 = cos(ry), s2 = sin(ry), c3 = cos(rz), s3 = sin(rz);
      vec3 U = vec3(c3 * c2, s3 * c2, -s2);
      vec3 V = vec3(c3 * s2 * s1 - s3 * c1, s3 * s2 * s1 + c3 * c1, c2 * s1);
      vec3 N = cross(U, V);
      vec3 T = vec3(x * ar, y, f);
      float den = dot(N, d);
      float k = dot(N, T) / (abs(den) < 1e-6 ? 1e-6 : den);
      vec3 hp = k * d - T;
      vec2 uv = vec2(dot(U, hp) / ar, dot(V, hp)) / max(s, 1e-3);`
  setFunction({
    name: 'persp',
    type: 'coord',
    inputs: PERSP_IN,
    glsl: PERSP + `
      return k > 0.0 ? uv + 0.5 : vec2(-10.0);`,
  })
  setFunction({
    name: 'perspMatte',
    type: 'src',
    inputs: PERSP_IN.concat([{ type: 'float', name: 'side', default: 0 }]),
    glsl: PERSP + `
      float inside = (k > 0.0 && abs(uv.x) <= 0.5 && abs(uv.y) <= 0.5) ? 1.0 : 0.0;
      float front = den > 0.0 ? 1.0 : 0.0;
      float m = side < 0.5 ? inside * front : side < 1.5 ? inside * (1.0 - front) : inside;
      return vec4(vec3(m), 1.0);`,
  })

  // ─── slats (segmented DVE moves) ──────────────────────────────────────────
  setFunction({
    name: 'slats',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'vec4', name: 'bg', default: 0 },
      { type: 'float', name: 't', default: 0.5 },
      { type: 'float', name: 'n', default: 6 },
      { type: 'float', name: 'dir', default: 0 },
      { type: 'float', name: 'mode', default: 0 },
    ],
    glsl: `
      float a = dir < 0.5 ? _st.x : _st.y, b = dir < 0.5 ? _st.y : _st.x;
      float nn = max(floor(n), 1.0), cell = floor(a * nn), l = fract(a * nn);
      float tt = clamp(t, 0.0, 1.0), sp = -1.0;
      if (mode < 0.5)      { if (l < 1.0 - tt) sp = l / max(1.0 - tt, 1e-4); }
      else if (mode < 1.5) { if (l < 1.0 - tt) sp = l + tt; }
      else if (mode < 2.5) { float h = 0.5 * tt; if (l < 0.5 - h) sp = l + h; else if (l > 0.5 + h) sp = l - h; }
      else                 { if (abs(l - 0.5) < 0.5 * (1.0 - tt)) sp = 0.5 + (l - 0.5) / max(1.0 - tt, 1e-4); }
      if (sp < 0.0) return bg;
      float sa = (cell + sp) / nn;
      return texture2D(tex, dir < 0.5 ? vec2(sa, b) : vec2(b, sa));`,
  })

  // ─── pageTurn (cylinder page turn) ────────────────────────────────────────
  setFunction({
    name: 'pageTurn',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'vec4', name: 'under', default: 0 },
      { type: 'float', name: 't', default: 0.5 },
      { type: 'float', name: 'angle', default: 0.6 },
      { type: 'float', name: 'radius', default: 0.08 },
      { type: 'float', name: 'back', default: 0 },
    ],
    glsl: `
      float ar = resolution.x / resolution.y, PI = 3.14159265;
      vec2 p = vec2(_st.x * ar, _st.y), n = vec2(cos(angle), sin(angle));
      float e = 0.5 * (ar * abs(n.x) + abs(n.y)), r = max(radius, 1e-3);
      float pos = mix(e, -e - (PI + 4.0) * r, clamp(t, 0.0, 1.0));   // ends with the shadow off-screen too
      float sd = dot(p - vec2(0.5 * ar, 0.5), n) - pos;     // distance past the fold line
      float uf = sd < 0.0 ? sd : (sd <= r ? r * asin(sd / r) : 1e9);
      float ub = sd < 0.0 ? PI * r - sd : (sd <= r ? r * (PI - asin(sd / r)) : 1e9);
      vec2 qf = p + n * (uf - sd), qb = p + n * (ub - sd);
      vec2 sf = vec2(qf.x / ar, qf.y), sb = vec2(qb.x / ar, qb.y);
      bool inB = ub < 1e8 && sb.x >= 0.0 && sb.x <= 1.0 && sb.y >= 0.0 && sb.y <= 1.0;
      bool inF = uf < 1e8 && sf.x >= 0.0 && sf.x <= 1.0 && sf.y >= 0.0 && sf.y <= 1.0;
      if (inB) {                                            // the curled-over back lies on top
        vec3 bc = back > 0.5 ? mix(texture2D(tex, sb).rgb, vec3(0.9), 0.35) : vec3(0.88);
        return vec4(bc * (sd >= 0.0 ? 0.7 + 0.3 * sd / r : 1.0), 1.0);
      }
      if (inF) return vec4(texture2D(tex, sf).rgb * (sd > 0.0 ? 1.0 - 0.4 * sd / r : 1.0), 1.0);
      vec4 u = under;
      u.rgb *= 1.0 - 0.5 * exp(-max(sd - r, 0.0) / (0.5 * r));  // contact shadow beside the curl
      return u;`,
  })

  // ─── mosaic (tile-averaged) ───────────────────────────────────────────────
  setFunction({
    name: 'mosaic',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'nx', default: 32 },
      { type: 'float', name: 'ny', default: 24 },
      { type: 'float', name: 'taps', default: 4 },
    ],
    glsl: `
      vec2 g = max(vec2(nx, ny), 1.0), cell = floor(_st * g);
      float T = clamp(floor(taps), 1.0, 8.0);
      vec4 acc = vec4(0.0);
      for (int i = 0; i < 8; i++) for (int j = 0; j < 8; j++)
        if (float(i) < T && float(j) < T)
          acc += texture2D(tex, (cell + (vec2(float(i), float(j)) + 0.5) / T) / g);
      return acc / (T * T);`,
  })

  // ─── lumaLut (ChromaF/X) ──────────────────────────────────────────────────
  // Open Video Toaster source (research note 04 §A): B&W feeds the LUT a luma-only picture; Color
  // feeds it the composite signal, four samples per subcarrier cycle (Y − I, Y − Q, Y + I, Y + Q),
  // each indexing the same table. Decoding those gives chroma' ≈ table chroma + (slope of the
  // table's luma) × input chroma, so a negative table also flips the hue. YIQ with the Toaster's
  // matrix (lut2.a RGBYIQ). Out-of-range indices clamp (LUT_DupEdges); Hydra's outputs would wrap.
  const LUT_READ = (k, sv) => `
      vec3 m${k} = texture2D(table, vec2(${sv}, r)).rgb;
      if (blur > 0.5) m${k} = (m${k} + texture2D(table, vec2(clamp(${sv} - bx, 0.0, 0.999), r)).rgb
                                    + texture2D(table, vec2(clamp(${sv} + bx, 0.0, 0.999), r)).rgb) / 3.0;
      vec3 t${k} = vec3(dot(m${k}, TY), dot(m${k}, TI), dot(m${k}, TQ));`
  setFunction({
    name: 'lumaLut',
    type: 'color',
    inputs: [
      { type: 'sampler2D', name: 'table', default: out0 },
      { type: 'float', name: 'row', default: 0 },
      { type: 'float', name: 'filter', default: 0 },
      { type: 'float', name: 'poster', default: 0 },
      { type: 'float', name: 'bw', default: 1 },
      { type: 'float', name: 'blur', default: 0 },
      { type: 'float', name: 'comp', default: 0 },
    ],
    glsl: `
      const vec3 TY = vec3(0.299, 0.587, 0.114), TI = vec3(0.596, -0.275, -0.321), TQ = vec3(0.212, -0.523, 0.311);
      vec3 c = clamp(_c0.rgb, 0.0, 1.0);
      float Y = dot(c, TY);
      vec2 IQ = bw > 0.5 ? vec2(0.0) : vec2(dot(c, TI), dot(c, TQ));
      float sy = gl_FragCoord.y / resolution.y;          // = _st.y (0 at the top), measured
      float r = filter > 0.5 ? fract(sy + row) : clamp(row, 0.0, 0.999);
      vec4 s = Y + vec4(-IQ.x, -IQ.y, IQ.x, IQ.y);       // the four phase samples (all Y in B&W)
      if (poster > 1.5) s = (min(floor(s * poster), poster - 1.0) + 0.5) / poster;   // band centres (lut8.a)
      if (comp > 0.5) s = (19.5 + 64.5 * s) / 96.0;      // the Toaster's 96-column composite axis
      s = clamp(s, 0.0, 0.999);
      float bx = 1.0 / 96.0;                             // Blurred: one 3-tap pass along the strip` +
      LUT_READ(0, 's.x') + `
      if (bw > 0.5) return vec4(m0, _c0.a);` + LUT_READ(1, 's.y') + LUT_READ(2, 's.z') + LUT_READ(3, 's.w') + `
      vec4 o = vec4(t0.x - t0.y, t1.x - t1.z, t2.x + t2.y, t3.x + t3.z);
      float Yo = 0.25 * (o.x + o.y + o.z + o.w), Io = 0.5 * (o.z - o.x), Qo = 0.5 * (o.w - o.y);
      vec3 rgb = vec3(Yo + 0.956 * Io + 0.621 * Qo, Yo - 0.272 * Io - 0.647 * Qo, Yo - 1.106 * Io + 1.703 * Qo);
      return vec4(clamp(rgb, 0.0, 1.0), _c0.a);`,
  })

  // ─── cubeFace / cubeMatte (Toaster Cube) ──────────────────────────────────
  const CUBE_IN = [
    { type: 'float', name: 'face', default: 0 },
    { type: 'float', name: 'rx', default: 0 },
    { type: 'float', name: 'ry', default: 0 },
    { type: 'float', name: 'rz', default: 0 },
    { type: 'float', name: 'dist', default: 2 },
    { type: 'float', name: 'x', default: 0 },
    { type: 'float', name: 'y', default: 0 },
    { type: 'float', name: 's', default: 1 },
    { type: 'float', name: 'depth', default: 1 },
  ]
  // Box W × H × D (W = aspect·s, H = s, D = depth·W) centred at (x·aspect, y, dist + D/2), so face 0
  // sits on the screen plane at rest. For face i: outward normal n, picture-down axis v, right axis
  // u = cross(n, v) (an upright, unmirrored picture seen from outside). The ray hits the face's plane
  // at λ; the face is visible where the ray meets it from outside (dot(n, d) < 0) inside its rectangle.
  const CUBE = `
      float ar = resolution.x / resolution.y;
      float f = max(dist, 0.05), Wd = ar * max(s, 1e-3), Hd = max(s, 1e-3), Dd = max(depth, 1e-3) * Wd;
      vec3 d = vec3((_st - 0.5) * vec2(ar, 1.0), f);
      float c1 = cos(rx), s1 = sin(rx), c2 = cos(ry), s2 = sin(ry), c3 = cos(rz), s3 = sin(rz);
      mat3 R = mat3(c3 * c2, s3 * c2, -s2,
                    c3 * s2 * s1 - s3 * c1, s3 * s2 * s1 + c3 * c1, c2 * s1,
                    c3 * s2 * c1 + s3 * s1, s3 * s2 * c1 - c3 * s1, c2 * c1);
      vec3 C = vec3(x * ar, y, f + 0.5 * Dd);
      float cov = 0.0, hit = 0.0;
      vec2 uv = vec2(-10.0);
      for (int i = 0; i < 6; i++) {
        float fi = float(i);
        vec3 n = i == 0 ? vec3(0.0, 0.0, -1.0) : i == 1 ? vec3(1.0, 0.0, 0.0) : i == 2 ? vec3(0.0, 0.0, 1.0)
               : i == 3 ? vec3(-1.0, 0.0, 0.0) : i == 4 ? vec3(0.0, -1.0, 0.0) : vec3(0.0, 1.0, 0.0);
        vec3 v = i == 4 ? vec3(0.0, 0.0, -1.0) : i == 5 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
        vec3 u = cross(n, v);
        float hn = i == 0 || i == 2 ? 0.5 * Dd : i == 1 || i == 3 ? 0.5 * Wd : 0.5 * Hd;
        float eu = i == 1 || i == 3 ? Dd : Wd;
        float ev = i == 4 || i == 5 ? Dd : Hd;
        vec3 nw = R * n, uw = R * u, vw = R * v, P0 = C + nw * hn;
        float den = dot(nw, d);
        if (den < -1e-6) {
          float lam = dot(nw, P0) / den;
          vec3 h = lam * d - P0;
          vec2 q = vec2(dot(uw, h) / eu, dot(vw, h) / ev);
          if (lam > 0.0 && abs(q.x) <= 0.5 && abs(q.y) <= 0.5) {
            cov = 1.0;
            if (abs(fi - face) < 0.5) { hit = 1.0; uv = q + 0.5; }
          }
        }
      }`
  setFunction({
    name: 'cubeFace',
    type: 'coord',
    inputs: CUBE_IN,
    glsl: CUBE + `
      return uv;`,
  })
  setFunction({
    name: 'cubeMatte',
    type: 'src',
    inputs: CUBE_IN,
    glsl: CUBE + `
      float m = face < -0.5 ? cov : hit;
      return vec4(vec3(m), 1.0);`,
  })

  // ─── wrapSphere (Mirage-style globe) ──────────────────────────────────────
  setFunction({
    name: 'wrapSphere',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'vec4', name: 'bg', default: 0 },
      { type: 'float', name: 'radius', default: 0.4 },
      { type: 'float', name: 'spin', default: 0 },
      { type: 'float', name: 'tilt', default: 0 },
      { type: 'float', name: 'light', default: 0.6 },
      { type: 'float', name: 'cx', default: 0.5 },
      { type: 'float', name: 'cy', default: 0.5 },
      { type: 'float', name: 'rep', default: 1 },
    ],
    glsl: `
      float ar = resolution.x / resolution.y, rad = max(radius, 1e-3);
      vec2 d = (_st - vec2(cx, cy)) * vec2(ar, 1.0) / rad;
      float rr = dot(d, d);
      if (rr >= 1.0) return bg;
      float edge = clamp((1.0 - sqrt(rr)) * resolution.y * rad / 1.5, 0.0, 1.0);   // anti-aliased rim
      vec3 n = vec3(d, -sqrt(1.0 - rr));                 // the viewer looks along +z; y is down
      float ct = cos(tilt), st = sin(tilt), cs = cos(spin), ss = sin(spin);
      vec3 q = vec3(n.x, ct * n.y - st * n.z, st * n.y + ct * n.z);   // undo the tilt (about x)
      q = vec3(cs * q.x + ss * q.z, q.y, -ss * q.x + cs * q.z);       // undo the spin (about y)
      float u = fract(atan(q.x, -q.z) / 6.2831853 * max(floor(rep), 1.0) + 0.5);
      float v = asin(clamp(q.y, -1.0, 1.0)) / 3.14159265 + 0.5;
      vec3 L = normalize(vec3(-0.5, -0.6, -0.65));
      float shade = mix(1.0, 0.2 + 0.9 * max(dot(n, L), 0.0), clamp(light, 0.0, 1.0));
      return mix(bg, vec4(texture2D(tex, vec2(u, v)).rgb * shade, 1.0), edge);`,
  })

  // ─── wrapSurface (Mirage-style analytic shapes) ──────────────────────────
  // Quantel US 5,103,217 splats each surface point forward and keeps the nearest (a Z-buffer): a
  // scatter. A fragment shader can only gather, so each pixel casts a ray instead and steps along
  // it by the shape's distance function (sphere tracing). The first hit is the nearest surface, so
  // the hidden parts of a torus or a spiky ball drop out as they did behind the Mirage's Z compare.
  // Camera as persp: eye at the origin, the shape centred at z = dist, rotated R = Rz·Ry·Rx.
  // Object space: x right, y down, z away from the viewer. All sizes in screen heights.
  const SURF_SDF = (out, p) => `
      float ${out};
      {
        vec3 sp = ${p};
        if (shape < 0.5) {                                // cylinder, axis y
          ${out} = max(length(sp.xz) - rad, abs(sp.y) - hh);
        } else if (shape < 1.5) {                         // cone, apex up (−y)
          float cr = rad * (hh + sp.y) / (2.0 * hh);
          ${out} = max((length(sp.xz) - cr) * coneK, abs(sp.y) - hh);
        } else if (shape < 2.5) {                         // torus round y
          ${out} = length(vec2(length(sp.xz) - rad, sp.y)) - hh;
        } else if (shape < 3.5) {                         // spiky sphere
          float sl = max(length(sp), 1e-5);
          float su = atan(sp.x, -sp.z), sv = acos(clamp(sp.y / sl, -1.0, 1.0));
          float sk = pow(abs(sin(4.0 * su) * sin(4.0 * sv)), 6.0);
          ${out} = (sl - rad - hh * sk) * 0.45;
        } else {                                          // waving sheet
          float sw = hh * sin(6.2831853 * (sp.x / (2.0 * rad * ar) * rep + phase));
          ${out} = max(abs(sp.z - sw) * 0.5 - 0.002, max(abs(sp.x) - rad * ar, abs(sp.y) - rad));
        }
      }`
  setFunction({
    name: 'wrapSurface',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'vec4', name: 'bg', default: 0 },
      { type: 'float', name: 'shape', default: 0 },
      { type: 'float', name: 'size', default: 0.3 },
      { type: 'float', name: 'amt', default: 0.3 },
      { type: 'float', name: 'rx', default: 0.3 },
      { type: 'float', name: 'ry', default: 0 },
      { type: 'float', name: 'rz', default: 0 },
      { type: 'float', name: 'phase', default: 0 },
      { type: 'float', name: 'rep', default: 1 },
      { type: 'float', name: 'light', default: 0.6 },
      { type: 'float', name: 'dist', default: 2 },
    ],
    glsl: `
      float ar = resolution.x / resolution.y, f = max(dist, 0.3);
      float rad = max(size, 1e-3), hh = max(amt, 1e-3);
      float coneK = 2.0 * hh / sqrt(4.0 * hh * hh + rad * rad);
      vec3 dn = normalize(vec3((_st - 0.5) * vec2(ar, 1.0), f));
      float c1 = cos(rx), s1 = sin(rx), c2 = cos(ry), s2 = sin(ry), c3 = cos(rz), s3 = sin(rz);
      vec3 U = vec3(c3 * c2, s3 * c2, -s2);
      vec3 V = vec3(c3 * s2 * s1 - s3 * c1, s3 * s2 * s1 + c3 * c1, c2 * s1);
      vec3 W = cross(U, V);
      vec3 C = vec3(0.0, 0.0, f);
      float B = shape > 3.5 ? rad * sqrt(ar * ar + 1.0) + hh + 0.02 : rad + hh + 0.02;   // bounding sphere
      float bb = dot(dn, C), disc = bb * bb - dot(C, C) + B * B;
      if (disc <= 0.0) return bg;
      float t = max(bb - sqrt(disc), 0.0), t1 = bb + sqrt(disc);
      float px = 1.5 / (resolution.y * f);              // one pixel's width per unit of ray length
      float best = 1e9, hit = 0.0;
      vec3 q = vec3(0.0), qb = vec3(0.0);
      for (int i = 0; i < 80; i++) {
        vec3 wp = t * dn - C;
        q = vec3(dot(U, wp), dot(V, wp), dot(W, wp));` + SURF_SDF('dd', 'q') + `
        float rel = dd / (t * px);
        if (rel < best) { best = rel; qb = q; }
        if (dd < 2e-4 * t) { hit = 1.0; qb = q; break; }
        t += dd;
        if (t > t1) break;
      }
      float cov = hit > 0.5 ? 1.0 : 1.0 - clamp(best, 0.0, 1.0);    // anti-aliased silhouette
      if (cov <= 0.0) return bg;
      vec2 e = vec2(1e-3, -1e-3);` + SURF_SDF('n0', 'qb + e.xyy') + SURF_SDF('n1', 'qb + e.yyx') +
      SURF_SDF('n2', 'qb + e.yxy') + SURF_SDF('n3', 'qb + e.xxx') + `
      vec3 no = normalize(e.xyy * n0 + e.yyx * n1 + e.yxy * n2 + e.xxx * n3);
      vec3 nw = U * no.x + V * no.y + W * no.z;
      if (dot(nw, dn) > 0.0) nw = -nw;                  // two-sided (the sheet, the cone's inside)
      float R1 = max(floor(rep), 1.0);
      float au = atan(qb.x, -qb.z) / 6.2831853 + 0.5;
      vec2 uv;
      if (shape < 1.5)      uv = vec2(fract(au * R1 + phase), clamp(qb.y / (2.0 * hh) + 0.5, 0.0, 1.0));
      else if (shape < 2.5) uv = vec2(fract(au * R1 + phase), fract(atan(qb.y, length(qb.xz) - rad) / 6.2831853 + 0.5));
      else if (shape < 3.5) uv = vec2(fract(au * R1 + phase), acos(clamp(qb.y / max(length(qb), 1e-5), -1.0, 1.0)) / 3.14159265);
      else                  uv = vec2(qb.x / (2.0 * rad * ar) + 0.5, qb.y / (2.0 * rad) + 0.5);
      vec3 L = normalize(vec3(-0.5, -0.6, -0.65));
      float shade = mix(1.0, 0.2 + 0.9 * max(dot(nw, L), 0.0), clamp(light, 0.0, 1.0));
      return mix(bg, vec4(texture2D(tex, uv).rgb * shade, 1.0), cov);`,
  })

  // ─── composite (NTSC composite encode / decode) ──────────────────────────
  // The Toaster sampled composite video at 4 × the colour subcarrier (research note 04 §A).
  // Encode: c = Y + I cos θ + Q sin θ, θ = 2π·cycles·x + φ, with φ flipping by π every line (227.5
  // cycles a line) and every frame (dot crawl). Decode as a TV does: chroma by synchronous
  // demodulation, averaged over a whole number of cycles (8 taps over 1–3 cycles cancel the 2θ
  // product exactly); luma by a notch (the average over one cycle), raw, or a one-line comb.
  // Toaster YIQ matrix (lut2.a).
  const COMP_C = (out, x, y) => `
      float ${out};
      {
        vec3 cc = texture2D(tex, vec2(${x}, ${y})).rgb;
        float th = 6.2831853 * cycles * (${x}) + ph + (${y} < yl - 1e-6 ? 3.14159265 : 0.0);
        ${out} = dot(cc, TY) + dot(cc, TI) * cos(th) + dot(cc, TQ) * sin(th);
      }`
  let compTaps = ''
  for (let k = 0; k < 8; k++) {
    compTaps += `
      {
        float xk = xc + (${(k + 0.5) / 8} - 0.5) * M / cycles;` + COMP_C('ck', 'xk', 'yl') + `
        if (mode > 1.5) {` + COMP_C('cp', 'xk', 'yp') + `
          ck = 0.5 * (ck - cp);
        }
        float tk = 6.2831853 * cycles * xk + ph + tint;
        Id += ck * cos(tk); Qd += ck * sin(tk);
      }`
  }
  let lumaTaps = ''
  for (let k = 0; k < 4; k++) {
    lumaTaps += `
        {
          float xk = xc + (${(k + 0.5) / 4} - 0.5) / cycles;` + COMP_C('lk', 'xk', 'yl') + `
          Yd += 0.25 * lk;
        }`
  }
  setFunction({
    name: 'composite',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'cycles', default: 190 },
      { type: 'float', name: 'mode', default: 0 },
      { type: 'float', name: 'smear', default: 1 },
      { type: 'float', name: 'lines', default: 240 },
      { type: 'float', name: 'crawl', default: 1 },
      { type: 'float', name: 'tint', default: 0 },
      { type: 'float', name: 'sat', default: 1 },
    ],
    glsl: `
      const vec3 TY = vec3(0.299, 0.587, 0.114), TI = vec3(0.596, -0.275, -0.321), TQ = vec3(0.212, -0.523, 0.311);
      float nl = max(floor(lines), 2.0);
      float L = floor(_st.y * nl);
      float yl = (L + 0.5) / nl, yp = (L - 0.5) / nl;   // this line and the one above
      float xc = _st.x;
      float frame = floor(time * 29.97);
      float ph = 3.14159265 * (mod(L, 2.0) + mod(frame, 2.0) * step(0.5, crawl));
      float M = clamp(floor(smear + 0.5), 1.0, 3.0);
      float Id = 0.0, Qd = 0.0, Yd = 0.0;` + compTaps + `
      Id *= 0.25 * sat; Qd *= 0.25 * sat;
      if (mode < 0.5) {` + lumaTaps + `
      } else {` + COMP_C('c0', 'xc', 'yl') + `
        Yd = c0;
        if (mode > 1.5) {` + COMP_C('c1', 'xc', 'yp') + `
          Yd = 0.5 * (c0 + c1);
        }
      }
      vec3 rgb = vec3(Yd + 0.956 * Id + 0.621 * Qd, Yd - 0.272 * Id - 0.647 * Qd, Yd - 1.106 * Id + 1.703 * Qd);
      return vec4(clamp(rgb, 0.0, 1.0), 1.0);`,
  })

  // ─── recurse (Quantel motion-adaptive recursive framestore) ────────────────
  // US 4,163,249: F_n = K11(Δ)·V_n + K12(Δ)·F_{n−1}, the coefficients shifting with Δ = |V − F|.
  // keep = K12. Each step moves at least 1/255 towards the live picture, so 8-bit outputs still
  // settle (a plain mix stalls when (1 − keep)·Δ rounds to zero).
  setFunction({
    name: 'recurse',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'k', default: 0.875 },
      { type: 'float', name: 'adapt', default: 4 },
      { type: 'float', name: 'mode', default: 0 },
    ],
    glsl: `
      vec3 d = _c0.rgb - _c1.rgb;                       // live − stored
      float m = clamp(max(max(abs(d.r), abs(d.g)), abs(d.b)) * max(adapt, 0.0), 0.0, 1.0);
      float keep = clamp(k, 0.0, 1.0) * (mode < 0.5 ? 1.0 - m : m);
      vec3 st = d * (1.0 - keep);
      st = sign(d) * max(abs(st), min(abs(d), vec3(1.0 / 255.0)));
      return vec4(_c1.rgb + st, 1.0);`,
  })

  // ─── keyTrail (Toaster Trail on WHT / BLK) ────────────────────────────────
  // Research note 04 §C: a luma-keyed write into the framestore with no clear (LKEC.1 / LKEC.2):
  // F_n = key(live) ? live : F_{n−1}. A straight mix, so soft edges don't darken frame after frame.
  setFunction({
    name: 'keyTrail',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'clip', default: 0.5 },
      { type: 'float', name: 'soft', default: 0.05 },
      { type: 'float', name: 'mode', default: 0 },
    ],
    glsl: `
      float l = dot(_c0.rgb, ${LUMA});
      float w = max(soft, 1e-4);
      float k = smoothstep(clip - w, clip + w, l);
      if (mode > 0.5) k = 1.0 - k;                      // Trail on BLK: the dark parts are written
      return vec4(mix(_c1.rgb, _c0.rgb, k), 1.0);`,
  })

  // ─── tileStore (Panasonic WJ-MX50 Multi) ─────────────────────────────────
  setFunction({
    name: 'tileStore',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'vec4', name: 'prev', default: 0 },
      { type: 'float', name: 'n', default: 2 },
      { type: 'float', name: 'idx', default: 0 },
    ],
    glsl: `
      float g = max(floor(n), 1.0);
      vec2 cell = min(floor(_st * g), g - 1.0);
      float id = cell.y * g + cell.x;                   // row by row from the top left
      if (idx > -0.5 && abs(id - floor(idx + 0.5)) < 0.5) return texture2D(tex, fract(_st * g));
      return prev;`,
  })

  // ─── JS parameter helpers: glide (CVI Glide) and gate (Strobe / Burst / Shatter / beat) ─────
  const now = () => (typeof G.time === 'number' ? G.time : performance.now() / 1000)
  const val = (v) => (typeof v === 'function' ? v() : Number(v))
  // step(dt) runs once per new frame time, however many arguments call the returned function
  const perFrame = (step) => {
    let last = null, out = 0
    return () => {
      const t = now()
      if (t !== last) { out = step(last === null ? 0 : Math.max(0, t - last)); last = t }
      return out
    }
  }
  const glide = (target, rate = 0.5) => {
    let p = null
    return perFrame((dt) => {
      const x = val(target), rr = val(rate)
      if (p === null || !(rr > 0)) p = x
      else { const r = rr * dt; p += Math.max(-r, Math.min(r, x - p)) }
      return p
    })
  }
  const gate = (mode = 'strobe', a, b) => {
    if (!['strobe', 'burst', 'shatter', 'beat'].includes(mode)) fail(`gate: unknown mode '${mode}' (strobe, burst, shatter, beat)`)
    let n = -1, prev = 0
    return perFrame(() => {
      n++
      if (mode === 'strobe') return n % Math.max(1, Math.round(a ?? 4)) === 0 ? 1 : 0
      if (mode === 'burst') { const on = Math.max(1, Math.round(a ?? 4)), off = Math.max(0, Math.round(b ?? 8)); return n % (on + off) < on ? 1 : 0 }
      if (mode === 'shatter') return Math.floor(n * (a ?? 1)) % 2
      if (mode === 'beat') {
        const fft = G.a && G.a.fft, x = fft ? Number(fft[b ?? 0]) || 0 : 0, th = a ?? 0.5
        const up = x > th && prev <= th ? 1 : 0
        prev = x
        return up
      }
      return 0
    })
  }

  // tbar: the Toaster's Auto button. Durations in fields at 59.94 Hz are NT-Toaster's measured
  // Medium speeds for Switcher 2.0; a number is a duration in seconds.
  const TBAR_FIELDS = { wipe: 49, push: 54, fade: 64, trj: 88, fire: 113, shatter: 158, cube: 213, spin: 372, sheep: 670 }
  const tbar = (dur = 'wipe', opts = {}) => {
    if (typeof dur === 'string' && !(dur in TBAR_FIELDS)) fail(`tbar: unknown duration '${dur}' (${Object.keys(TBAR_FIELDS).join(', ')} or seconds)`)
    const { curve = 's', mode = 'pingpong', hold = 1, go } = opts
    if (!['pingpong', 'loop', 'once'].includes(mode)) fail(`tbar: unknown mode '${mode}' (pingpong, loop, once)`)
    if (!['s', 'linear'].includes(curve)) fail(`tbar: unknown curve '${curve}' (s, linear)`)
    const secs = () => (typeof dur === 'string' ? TBAR_FIELDS[dur] / 59.94 : Math.max(1e-3, val(dur)))
    let x = 0, dir = 1, wait = 0, moving = !go, prevGo = 0, reset = false
    return perFrame((dt) => {
      if (go) {                                         // Auto on demand: each rising edge runs to the other end
        const g = val(go) ? 1 : 0
        if (g && !prevGo && !moving && wait <= 0) { moving = true; dir = x < 0.5 ? 1 : -1 }
        prevGo = g
      }
      if (wait > 0) {                                   // holding at an end
        wait -= dt
        if (wait <= 0 && reset) { x = 0; reset = false }
      } else if (moving) {
        x += dir * dt / secs()
        if (dir > 0 ? x >= 1 : x <= 0) {
          x = Math.min(1, Math.max(0, x))
          wait = Math.max(0, val(hold))
          if (go) moving = false
          else if (mode === 'once') moving = false
          else if (mode === 'loop') { reset = true; if (wait <= 0) { x = 0; reset = false } }
          else dir = -dir
        }
      }
      return curve === 's' ? x * x * (3 - 2 * x) : x
    })
  }

  // counter: steps 0, 1, … n − 1 each frame trigger() is truthy (a gate), then wraps, or with
  // { once: true } stops at −1 (tileStore writes nothing: the WJ-MX50's ONCE). Between triggers it
  // holds (a live tile that freezes when the count moves on); { pulse: true } is −1 except on
  // trigger frames (one still per trigger).
  const counter = (trigger, n = 4, opts = {}) => {
    const { once = false, pulse = false } = opts
    let i = -1
    return perFrame(() => {
      const N = Math.max(1, Math.round(val(n)))
      const hit = !!val(trigger)
      if (hit) {
        if (once && i >= N - 1) i = -2
        else if (i > -2) i = (i + 1) % N
      }
      return i < 0 || (pulse && !hit) ? -1 : i
    })
  }

  // ─── chroma: ChromaF/X tables from built-ins (research note 04 §B) ───────────────────────────
  // A table is x = level (0 → 1), y = row (top → bottom). Strips vary along x only; the vertical
  // tools turn a strip into a table exactly as LUT4.a renders them. The 53 presets are not in the
  // released source (they were data files), so the presets are reconstructions from the manual's
  // names and the tool algorithms. Every builder returns a fresh, unrendered chain.
  const gx = () => G.gradient(0).r()                    // x as grey (speed 0: a still table)
  const gy = () => G.gradient(0).g()                    // y as grey
  const rgb = (c) => G.solid(c[0], c[1], c[2], 1)
  const strip = {
    normal: () => gx(),
    negative: () => gx().invert(),
    // spread(c0, c1, …): even stops; two stops are an exact linear RGB ramp (LUT_Spread), more are
    // joined with smoothstep segments (built-ins have no clamp)
    spread: (...cs) => {
      if (cs.length < 2) fail('chroma.strip.spread needs at least two colours')
      if (cs.length === 2) return rgb(cs[0]).add(gx().color(cs[1][0] - cs[0][0], cs[1][1] - cs[0][1], cs[1][2] - cs[0][2]))
      const w = 1 / (cs.length - 1)
      let ch = rgb(cs[0])
      for (let i = 1; i < cs.length; i++) {
        const d = [0, 1, 2].map((k) => cs[i][k] - cs[i - 1][k])
        ch = ch.add(gx().thresh((i - 0.5) * w, w / 2).color(d[0], d[1], d[2]))
      }
      return ch
    },
    spectrum: (n = 1) => G.osc(6.2832 * n, 0, 2.1),     // hue round n times (sinusoidal, not HSI)
    snow: (cols = 96) => G.osc(Math.PI * cols, 0, 0).thresh(0.5, 0),   // 1-column black/white bars
    poster: (S, n = 8) => S.pixelate(n, 4096),          // hold each band's centre, like LUT_DoQuantize
  }
  // Vertical tools (InterPos 0–6). Coord functions apply last-written-first; scroll* wrap (fract).
  const tool = {
    vspread: (top, bot) => top.mult(gy().invert()).add(bot.mult(gy())),                  // 0
    vspectrum: (n = 1, dir = 1) => tool.shift(strip.spectrum(n), dir),                   // 1 (approx.)
    shift: (S, dir = 1) => S.repeat(1, 1).modulateScrollX(gy(), dir),                    // 2/3: fract(x ± y)
    // 4/5: the strip then its mirror, at x ± 2y. modulateScrollX returns fract(st), so x is halved
    // first: fract(x/2 ± y), doubled, folded at 1.
    nuke: (S, dir = 1) => S.mirror(1, 0.5, 1, 0).scale(0.5, 1, 2, 0, 0).modulateScrollX(gy(), dir).scale(2, 1, 0.5, 0, 0),
    vposter: (S, steps = 6) => {                                                          // 6: 96 → 2 bands down
      const N = [96, 48, 32, 24, 19, 16, 13, 12, 10, 9, 8, 6, 4, 2]
      const k = Math.max(2, Math.min(14, Math.round(steps)))
      let ch = strip.poster(S(), N[0])
      for (let i = 1; i < k; i++) {
        const n = N[Math.round(i * 13 / (k - 1))], edge = i / k
        ch = ch.mult(gy().thresh(edge, 0).invert()).add(strip.poster(S(), n).mult(gy().thresh(edge, 0)))
      }
      return ch
    },
  }
  const fold2 = () => gx().mirror(1, 0.5, 1, 0).scale(0.5, 1, 2, 0, 0).repeat(1, 1).scale(0.5, 1, 2, 0, 0)   // two folds
  const solarize = () => gx().mirror(0.5, 0.5, 1, 0).color(2, 2, 2)
  const band = (lo, hi) => gx().thresh(lo, 0).sub(gx().thresh(hi, 0))
  const snowIn = (lo, hi) => gx().mult(band(lo, hi).invert()).add(strip.snow(48).mult(band(lo, hi)))
  const K = [0, 0, 0], W = [1, 1, 1]
  const PRESETS = {
    normal: () => strip.normal(),
    negative: () => strip.negative(),
    contrast: () => gx().contrast(2),
    brightness: () => gx().brightness(0.3),
    sepiatone: () => strip.spread(K, [0.45, 0.27, 0.1], [1, 0.93, 0.78]),
    marsfilter: () => tool.vspread(strip.spread(K, [0.65, 0.15, 0.05], [1, 0.65, 0.35]), strip.normal()),
    oceanfilter: () => tool.vspread(strip.spread([0, 0, 0.1], [0, 0.35, 0.55], [0.7, 1, 1]), strip.normal()),
    sunsetfilter: () => tool.vspread(strip.spread([0.1, 0, 0.2], [0.9, 0.3, 0.1], [1, 0.9, 0.45]), strip.normal()),
    solarfilter: () => tool.vspread(strip.spread(K, [1, 0.45, 0], [1, 1, 0.6]), strip.normal()),
    huefilter: () => strip.spectrum(),
    huebands: () => strip.poster(strip.spectrum(), 6),
    posterize: () => strip.poster(gx(), 8),
    lightposter: () => strip.poster(gx(), 12),
    heavyposter: () => strip.poster(gx(), 4),
    bwposter: () => strip.poster(gx(), 2),
    redposter: () => strip.poster(strip.spread(K, [1, 0.1, 0.05]), 4),
    solarize: () => solarize(),
    nuke: () => tool.nuke(gx()),
    nukesolar: () => tool.nuke(solarize()),
    crazynuke: () => tool.nuke(strip.spectrum()),
    fadetoneg: () => tool.vspread(strip.normal(), strip.negative()),
    fadepostneg: () => tool.vspread(strip.normal(), strip.poster(strip.negative(), 4)),
    chrome: () => fold2().color(0.9, 0.95, 1),
    gold: () => fold2().color(1, 0.8, 0.35),
    redchrome: () => fold2().color(1, 0.3, 0.25),
    fire: () => tool.shift(strip.spread(K, [0.8, 0.05, 0], [1, 0.75, 0], W)),
    snowmids: () => snowIn(0.35, 0.65),
    snowlights: () => snowIn(0.65, 1.01),
    snowdarks: () => snowIn(-0.01, 0.35),
    zebrastripe: () => strip.snow(16),
    stripefilter: () => tool.vspread(strip.snow(16), strip.normal()),
    greenneon: () => strip.snow(12).color(0, 1, 0.3),
    colorbands: () => strip.poster(strip.spectrum(2), 12),
    rainbostripe: () => strip.spectrum().mult(strip.snow(24)),
    rainbobands: () => strip.poster(strip.spectrum(), 8),
    softrainbow: () => strip.spectrum().saturate(0.55).brightness(0.1),
  }
  const key = (name) => String(name).toLowerCase().replace(/[^a-z]/g, '')
  // { authentic: true } lays the strip out on the Toaster's 96-column axis (use with lumaLut comp 1)
  const chroma = (name = 'normal', opts = {}) => {
    const make = PRESETS[key(name)]
    if (!make) fail(`chroma: unknown preset '${name}' (${Object.keys(PRESETS).join(', ')})`)
    const ch = make()
    if (!opts.authentic) return ch
    const k = 64.5 / 96, o = (19.5 / 96) / (1 - k)                 // x' = (x − 19.5/96) / k
    return ch.scale(1, k, 1, o, 0)
  }
  chroma.list = Object.keys(PRESETS)
  chroma.strip = strip
  chroma.tool = tool

  G.hydraToaster = { version: VERSION, glide, gate, tbar, counter, chroma }
  console.log(`${NAME} ${VERSION} loaded: .matte .wipe .nam .mirror .persp .cubeFace .lumaLut, wipePattern cellOrder perspMatte cubeMatte wrapSphere wrapSurface composite slats pageTurn mosaic tileStore, .recurse .keyTrail, hydraToaster.glide/gate/tbar/counter/chroma`)
})()
