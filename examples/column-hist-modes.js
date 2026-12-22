// columnHist modes — one argument at a time, on a lattice over the period-doubling cascade.
//   o0 the lattice: r 2.9 (left) → 3.6 (right), two map steps per clock step (f∘f), so it is still:
//      bands of the fixed point, the 2-cycle's two phases, the 4-cycle's four, then the onset of chaos
//   o1 K: 8 rows ↔ 128 rows every 3 s (sparse vs full sampling) · o2 sigma 0.002 → 0.02 (line width)
//   o3 gain 1 → 16 (how much density it takes to reach white)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { kick, step } = hydraToaster
const k = kick()
const s = step(8, 3)
const seed = () => gradient(0).g().color(0.8, 0.8, 0.8).add(solid(0.1, 0.1, 0.1))

src(o0).blend(src(o0).logisticBy(gradient(0).r(), 2.9, 3.6).logisticBy(gradient(0).r(), 2.9, 3.6).grain(0.002), s).blend(seed(), k).out(o0)
columnHist(o0, [8, 128].fast(2 / 3), 0.004, 6).color(1, 0.8, 0.4).out(o1)
columnHist(o0, 64, () => 0.011 + 0.009 * Math.sin(time * 0.4), 6).color(0.5, 1, 0.7).out(o2)
columnHist(o0, 64, 0.004, () => 8.5 + 7.5 * Math.sin(time * 0.4)).color(0.5, 0.8, 1).out(o3)

render()
