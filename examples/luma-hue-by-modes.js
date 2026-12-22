// lumaHueBy modes — one argument at a time on the same colorized radial ramp, with a soft
// rotating square as the CV (the square's inside is luma 1, outside 0, so depth sets the turn between them).
//   o0 depth sweeping −1 → 1 (spread 0): the square's hue turns against the outside
//   o1 spread stepping 0 → 1 → 2 → 4, 3 s each: more spectral rings, the square still offset
//   o2 sat sweeping 0 → 2 (depth ½, spread 1) · o3 depth stepping 0, ¼, ½, ¾ turn, 3 s each
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const base = () => shape(100, 0, 1.5).fold(1).lumaHue(0, 1, 1, 1)
const cv = () => shape(4, 0.35, 0.25).rotate(() => time * 0.05)

base().lumaHueBy(cv(), () => Math.sin(time * 0.3), 0).out(o0)

base().lumaHueBy(cv(), 0.5, [0, 1, 2, 4].fast(2 / 3)).out(o1)

base().lumaHueBy(cv(), 0.5, 1, () => 1 + Math.sin(time * 0.4)).out(o2)

base().lumaHueBy(cv(), [0, 0.25, 0.5, 0.75].fast(2 / 3), 0).out(o3)

render()
