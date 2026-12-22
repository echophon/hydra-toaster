// whitney — John Whitney's differential dynamics (Digital Harmony, 1980, "COLUMNBC").
//   whitney(n, ratio, radius, td, spot, glow, gain, expo, strobe, cx, cy)
//   Point i of n sits at angle 2π·td·ratio·i, radius radius·i/n. At ratio = p/q the points
//   fall into q spokes; just off it they curl into q-armed spirals.
//   hydraToaster.tonic(rate, Q, pull, offset) gives a ratio that slows down at every p/q (q ≤ Q);
//   offset 0.23 starts just below 1/4, so the figure opens with four arms drawing together.
//   o0 tonic drift · o1 canon (three delayed colour copies) · o2 open shutter · o3 td = 2, n = 2000
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

// One full cycle every 120 s, easing into each resonance so it holds long enough to read
const r = tonic(1 / 480, 6, 0.75, 0.23)
whitney(360, r).color(0.6, 0.9, 1).out(o0)

// Canon (Arabesque §4): the same figure restarted slightly behind, in other colours.
// The copies are recomputed, not recorded, so no frame history is needed.
const lag = 0.0006
whitney(360, r, 0.45, 1, 0.003).color(1, 0.3, 0.2)
  .add(whitney(360, () => r() - lag, 0.45, 1, 0.003).color(0.2, 1, 0.4))
  .add(whitney(360, () => r() - 2 * lag, 0.45, 1, 0.003).color(0.3, 0.4, 1))
  .out(o1)

// Shutter open over a sliver of the cycle: 8 strobe samples spread over expo of ratio.
// Points near the centre barely move (short dashes); the rim smears into arcs.
whitney(360, () => time / 400, 0.45, 1, 0.0025, 0, 1.2, 0.0015, 8).color(1, 0.8, 0.4).out(o2)

// td = 2 doubles every angular rate; 2000 points at the same cost (only nearby rings are read)
whitney(2000, tonic(1 / 1200, 8, 0.7, 0.1), 0.48, 2, 0.002, 0.3, 1).color(0.9, 0.5, 1).out(o3)

render()
