// colorize modes — band() and .colorize() one argument at a time, on one smooth field: drifting noise (0 … 0.9)
// with a soft bright disc gliding across it, so every luminance level is on screen.
//   o0 band th 0.15 ↔ 0.85: band is a soft threshold (its alpha, used by layer); everything brighter than th turns
//      orange, so the orange area shrinks as th rises
//   o1 band soft 0.005 ↔ 0.25 (th 0.5): a hard contour edge ↔ a soft ramp from navy to orange
//   o2 .colorize() thresholds squeezed toward 0.5 ↔ spread out (× 0.25 ↔ 1.2): two wide levels ↔ all five
//   o3 .colorize() bg: the colour below the first level (th 0.35) fades navy ↔ dark red; the levels stay put
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const field = () => noise(1.5, 0.03).color(0.45, 0.45, 0.45).add(solid(0.45, 0.45, 0.45))
  .add(shape(100, 0.1, 0.4).scrollX(() => 0.3 * Math.sin(time * 0.12)), 0.5)

solid(0.02, 0, 0.12).layer(field().band(() => 0.5 - 0.35 * Math.cos(time * 0.15), 0.02, 1, 0.6, 0.15)).out(o0)

solid(0.02, 0, 0.12).layer(field().band(0.5, () => 0.1275 - 0.1225 * Math.cos(time * 0.15), 1, 0.6, 0.15)).out(o1)

const s = () => 0.725 - 0.475 * Math.cos(time * 0.12)
field().colorize([
  [() => 0.5 - 0.35 * s(), 0.02, 0.10, 0.00, 0.60],
  [() => 0.5 - 0.18 * s(), 0.02, 0.00, 0.50, 1.00],
  [0.5, 0.02, 0.20, 1.00, 0.60],
  [() => 0.5 + 0.18 * s(), 0.02, 1.00, 0.90, 0.20],
  [() => 0.5 + 0.35 * s(), 0.02, 1.00, 1.00, 1.00],
], [0.02, 0, 0.1]).out(o2)

const k = () => 0.5 - 0.5 * Math.cos(time * 0.15)
field().colorize([
  [0.35, 0.02, 0.10, 0.50, 0.90],
  [0.55, 0.02, 0.95, 0.85, 0.30],
  [0.75, 0.02, 1.00, 1.00, 1.00],
], [() => 0.02 + 0.38 * k(), 0, () => 0.3 * (1 - k())]).out(o3)

render()
