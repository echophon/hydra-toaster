// scanFilter — the Contour / Curtain causal filter along the scan line. Each pixel sees an
// exponentially weighted past of its own line; HP = x − LP; out = dry·x + depth·edge-signal.
//   scanFilter(tex, width, depth, edge, dry, taps, vertical)
//   edge 0 HP (bipolar) · 1 |HP| · 2 rising · 3 falling · edge 0 + depth −1 = the low-pass smear
//   tex is a rendered output: here o0 holds the scene, the other three filter it
//   o0 the scene · o1 the analog "smear to the right" · o2 rising edges red, falling blue
//   o3 Sabattier: a folded (solarized) image with Mackie lines from scanFilter, horizontal + vertical
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// A scene with hard edges: a turning pentagon, a moving disc, and thresholded stripes in a ring
shape(5, 0.32, 0.005).rotate(() => time * 0.15)
  .add(shape(100, 0.12, 0.005).scrollX(() => 0.3 * Math.sin(time * 0.4)).color(1, 0.5, 0.2))
  .add(osc(8, 0.05, 1).thresh(0.5, 0).mult(shape(100, 0.75, 0.01).diff(shape(100, 0.55, 0.01))).color(0.3, 0.6, 1))
  .out(o0)

// The low-pass: every bright shape bleeds rightward, as a long time constant on analog video
scanFilter(o0, () => 0.04 + 0.03 * Math.sin(time * 0.5), -1, 0).out(o1)

// Two filters added: rising edges (dark → light along the beam) red, falling edges blue
scanFilter(o0, 0.006, 3, 2, 0).color(1, 0.25, 0.15)
  .add(scanFilter(o0, 0.006, 3, 3, 0).color(0.2, 0.5, 1))
  .out(o2)

// |HP| along the lines and down the columns gives outlines; over a folded copy of the scene
src(o0).fold(1.5).color(0.5, 0.45, 0.4)
  .add(scanFilter(o0, 0.004, 3, 1, 0)).add(scanFilter(o0, 0.004, 3, 1, 0, 12, 1))
  .out(o3)

render()
