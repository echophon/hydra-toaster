// matte × Hydra — built-ins as patterns, and the matte inside larger chains.
//   o0 a "fire" wipe: an upward bar torn by noise added into the pattern (the alpha of the added
//      noise is 0 via color(…, 0), because add() sums alpha too)
//   o1 repeat(): a 4 × 3 grid of square irises, all opening together
//   o2 posterize() on a rotated osc: stepped venetian slats arriving in sequence
//   o3 two wipes stacked with layer(): kaleid voronoi crystals bring in B, a radial iris brings in C
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const C = () => noise(3, 0.2).color(0.3, 0.8, 1)
const t = (rate = 8, ph = 0) => () => Math.min(1, Math.max(0, 1.2 * (1 - Math.abs(1 - 2 * ((time / rate + ph) % 1))) - 0.1))

A().layer(B().matte(gradient().g().invert().add(noise(4, 0.6).color(0.25, 0.25, 0.25, 0)), t(), 0.08, 0, 16)).out(o0)

A().layer(B().matte(shape(4, 0, 1.2).repeat(4, 3), t(), 0.03, 1)).out(o1)

A().layer(B().matte(osc(4, 0, 0).rotate(0.4).posterize(6, 1), t(), 0.02)).out(o2)

A().layer(B().matte(voronoi(8, 0.5, 0).kaleid(6), t(), 0.04))
  .layer(C().matte(shape(100, 0, 1.5), t(8, 0.5), 0.05, 1)).out(o3)

render()
