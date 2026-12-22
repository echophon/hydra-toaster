// .colorize() and band() — Scanimate-style luminance slicing into flat colour levels.
//   <chain>.band(th, soft, r, g, b)      one slice: soft luminance threshold → flat colour + alpha
//   <chain>.colorize(levels?, bg?)       stacks band() slices; levels = [[th, soft, r, g, b], ...]
//   o0 source · o1 default 5 levels · o2 custom palette · o3 hand-stacked bands, animated
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Source: soft gradients (gentle slices) plus hard edges (crisp slices)
noise(2.5, 0.08).mult(shape(60, 0.6, 0.6))
  .add(shape(4, 0.15, 0.1).rotate(() => time * 0.3), 0.8)
  .out(o0)

src(o0).colorize().out(o1)

// Thresholds rise from the background up to the highlights
const sunset = [
  [0.10, 0.04, 0.35, 0.05, 0.30],
  [0.30, 0.05, 0.85, 0.15, 0.25],
  [0.50, 0.05, 1.00, 0.50, 0.10],
  [0.72, 0.04, 1.00, 0.85, 0.40],
]
src(o0).colorize(sunset, [0.05, 0.0, 0.08]).out(o2)

// Hand-built: thresholds are ordinary Hydra arguments, so they animate.
// A tiny soft value gives a hard contour line that sweeps through the image.
solid(0, 0, 0.05)
  .layer(src(o0).band(0.2, 0.05, 0.1, 0.2, 0.6))
  .layer(src(o0).band(() => 0.45 + 0.3 * Math.sin(time * 0.7), 0.01, 0.2, 1, 0.8))
  .layer(src(o0).band(0.85, 0.02, 1, 1, 1))
  .out(o3)

render()
