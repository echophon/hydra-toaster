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
 *                 7 barn door · 8 vee
 *         angle   rotation (radians) · rep > 1 repeats the pattern in cells ·
 *         cx, cy  pattern centre · border > 0 a coloured band (br, bg, bb) on the edge
 *       The pattern is in screen space (combines get no coordinates), so coord functions after
 *       .wipe() move both pictures but not the edge; for a warped edge use .matte on a warped
 *       pattern chain.
 *   <a>.nam(b, mode, soft)                                       combine
 *       Non-additive mix (video mixers' NAM): the whole pixel of the brighter (mode 0) or
 *       darker (mode 1) source wins, so hues never blend (unlike a per-channel max).
 *       soft > 0 blends over a luma difference of ±soft.
 *   cellOrder(nx, ny, order, sub, seed)                          src
 *       Grey arrival time per cell, a pattern for .matte: order 0 random · 1 snake ·
 *       2 raster · 3 diagonal · 4 clockwise spiral inward. sub 1 adds an in-cell bar so the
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
 * ─── Colour ─────────────────────────────────────────────────────────────────
 *   <chain>.lumaLut(table, row, filter, poster, bw)              color
 *       ChromaF/X: recolour by luma through a table, which is any Hydra output
 *       (x = luma dark → bright, y = table row, top → bottom).
 *         row     which row (0…1; animate it to cycle) · filter 1 uses the screen row instead,
 *                 offset by row (the Toaster's Filter mode)
 *         poster  > 1 quantises luma into bands first
 *         bw      1 replaces the colour (B&W button) · 0 adds the table's deviation from grey
 *                 to the original colour (Color button; the Toaster's exact rule is unknown)
 *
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
 *       Both are safe to use in several places: their state steps once per frame.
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
 *   await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.3.0/hydra-toaster.js')
 * loadScript resolves even when the URL fails to load, so check that
 * `hydraToaster.version` exists afterwards.
 */
;(() => {
  const NAME = 'hydra-toaster'
  const VERSION = '0.3.0'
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

  // ─── wipe (Grass Valley wipe solid) ───────────────────────────────────────
  setFunction({
    name: 'wipe',
    type: 'combine',
    inputs: [
      { type: 'float', name: 't', default: 0.5 },
      { type: 'float', name: 'shape', default: 0 },
      { type: 'float', name: 'soft', default: 0.02 },
      { type: 'float', name: 'angle', default: 0 },
      { type: 'float', name: 'rep', default: 1 },
      { type: 'float', name: 'cx', default: 0.5 },
      { type: 'float', name: 'cy', default: 0.5 },
      { type: 'float', name: 'border', default: 0 },
      { type: 'float', name: 'br', default: 1 },
      { type: 'float', name: 'bg', default: 1 },
      { type: 'float', name: 'bb', default: 1 },
    ],
    glsl: `
      vec2 st = gl_FragCoord.xy / resolution.xy;          // combines get no _st; this equals it (y 0 at top)
      float ar = resolution.x / resolution.y;
      float ca = cos(angle), sa = sin(angle);
      vec2 c = vec2(cx, cy);
      bool rp = rep > 1.0;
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
        vec2 a = abs(p);
        float w;
        if (shape < 0.5)      w = p.x;                                    // bar
        else if (shape < 1.5) w = max(a.x, a.y);                          // box
        else if (shape < 2.5) w = a.x + a.y;                              // diamond
        else if (shape < 3.5) w = length(p);                              // circle
        else if (shape < 4.5) w = fract(atan(p.x, -p.y) / 6.2831853);    // clock: 12 o'clock, clockwise
        else if (shape < 5.5) w = length(p) * (1.0 - 0.45 * cos(5.0 * atan(p.x, -p.y)));  // star
        else if (shape < 6.5) w = min(a.x, a.y);                          // cross
        else if (shape < 7.5) w = a.x;                                    // barn door
        else                  w = p.y + a.x;                              // vee
        if (i == 9) v = w; else { vmin = min(vmin, w); vmax = max(vmax, w); }
      }
      float pn = (shape > 3.5 && shape < 4.5) ? v : clamp((v - vmin) / max(vmax - vmin, 1e-4), 0.0, 1.0);
      float w = max(soft, 1e-4);
      float bw = max(border, 0.0);
      float tt = t * (1.0 + 2.0 * w + bw) - w;          // range extension incl. the border band
      float kB = clamp((tt - bw - pn) / w + 0.5, 0.0, 1.0);
      float kE = clamp((tt - pn) / w + 0.5, 0.0, 1.0) * step(1e-5, bw);
      vec3 o = mix(_c0.rgb, vec3(br, bg, bb), kE);
      o = mix(o, _c1.rgb, kB);
      return vec4(o, mix(_c0.a, _c1.a, kB));`,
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
  setFunction({
    name: 'lumaLut',
    type: 'color',
    inputs: [
      { type: 'sampler2D', name: 'table', default: out0 },
      { type: 'float', name: 'row', default: 0 },
      { type: 'float', name: 'filter', default: 0 },
      { type: 'float', name: 'poster', default: 0 },
      { type: 'float', name: 'bw', default: 1 },
    ],
    glsl: `
      float l = clamp(dot(_c0.rgb, ${LUMA}), 0.0, 1.0);
      if (poster > 1.5) l = min(floor(l * poster), poster - 1.0) / (poster - 1.0);
      float sy = gl_FragCoord.y / resolution.y;          // = _st.y (0 at the top), measured
      float r = filter > 0.5 ? fract(sy + row) : clamp(row, 0.0, 1.0);
      vec3 m = texture2D(table, vec2(l, r)).rgb;
      vec3 o = bw > 0.5 ? m : clamp(_c0.rgb + (m - vec3(l)), 0.0, 1.0);
      return vec4(o, _c0.a);`,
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

  G.hydraToaster = { version: VERSION, glide, gate }
  console.log(`${NAME} ${VERSION} loaded: .matte .wipe .nam .mirror .persp .cubeFace .lumaLut, cellOrder perspMatte cubeMatte wrapSphere slats pageTurn mosaic, hydraToaster.glide/gate`)
})()
