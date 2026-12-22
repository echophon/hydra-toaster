// logistic × Hydra — coupled lattices (f∘f per step) with built-in Hydra stages.
//   o0 duotone: the lattice through .color() twice (value → amber, 1 − value → blue via .invert())
//   o1 the lattice that o0 colours (r = 3.56)
//   o2 r from a moving shape (logisticBy): the edge of chaos follows the shape around
//   o3 the lattice (o1) as a key: an osc .mask()ed by its thresholded domains, so the domains become windows
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { kick, step } = hydraToaster
const k = kick()                // seed: 1 for the first 0.1 s
const s = step(5)                // clock: 5 steps a second, so nothing flashes; structure grows over ~10 s
const seed = () => noise(1.5, 0).color(0.4, 0.4, 0.4).add(solid(0.5, 0.5, 0.5))   // smooth, 0.1 … 0.9

src(o1)
  .blend(src(o1).diffuse(o1, 0.12).logistic(3.56).logistic(3.56), s)
  .blend(seed(), k)
  .out(o1)
src(o1).color(1, 0.6, 0.2).add(src(o1).invert().color(0.1, 0.3, 0.8)).out(o0)
osc(30, 0.05, 1.3).mask(src(o1).thresh(0.6, 0.05)).out(o3)
const shp = () => shape(4, 0.35, 0.3).rotate(() => time * 0.1).scrollX(() => 0.2 * Math.sin(time * 0.1))
src(o2)
  .blend(src(o2).diffuse(o2, 0.12).logisticBy(shp(), 3.3, 3.65).logisticBy(shp(), 3.3, 3.65), s)
  .blend(seed(), k)
  .out(o2)

render()
