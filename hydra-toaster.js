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
 *       voronoi(), osc(), src(s0) (a luma wipe from a picture), hydra-lzx's .hv / .polar.
 *       Because only alpha changes, layer() mixes exactly; mask() would darken instead.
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
 *   await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.1.0/hydra-toaster.js')
 * loadScript resolves even when the URL fails to load, so check that
 * `hydraToaster.version` exists afterwards.
 */
;(() => {
  const NAME = 'hydra-toaster'
  const VERSION = '0.1.0'
  const fail = (msg) => { throw new Error(`${NAME}: ${msg}`) }

  const G = window
  if (typeof G.setFunction !== 'function' || typeof G.osc !== 'function') {
    fail('Hydra globals not found (setFunction/osc). Load this inside the Hydra editor or a makeGlobal embed.')
  }
  // NB (hydra-synth 1.4): function-valued *defaults* in setFunction break compilation, so every
  // default here is a plain number.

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

  G.hydraToaster = { version: VERSION }
  console.log(`${NAME} ${VERSION} loaded: .matte .mirror`)
})()
