// columnHist — a histogram of each column's values, drawn up the column (value 1 at the top).
//   columnHist(tex, K, sigma, gain)     src    K rows sampled (≤ 128), sigma = line width in value units
//   With a parameter laid across x it is a bifurcation diagram. Here: the logistic map, r 2.8 (left) → 4
//   (right). One line = a fixed point, 2, 4, 8 lines = cycles, a filled band = chaos; the white gaps in
//   the band are periodic windows (period 3 near r = 3.83).
//   o0 holds the lattice: every pixel runs its own map, rows seeded with different x. It is not shown,
//   because a chaotic lattice is per-pixel noise; render(o0) to look at it.
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { kick, step } = hydraToaster
const k = kick()
const s = step(8, 3)
const seed = () => gradient(0).g().color(0.8, 0.8, 0.8).add(solid(0.1, 0.1, 0.1))

src(o0).blend(src(o0).logisticBy(gradient(0).r(), 2.8, 4).grain(0.002), s).blend(seed(), k).out(o0)
columnHist(o0, 128, 0.003, 6).color(1, 0.8, 0.4).out(o1)

render(o1)
