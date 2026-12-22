// waveshape — waveshapers for 0–1 signals, best after a triangle such as .fold() or ramps(1).
//   <chain>.waveshape(mode, gain)   per channel:
//     0 sine (S-curve) · 1 antisine (2t − sine: steep ends, flat middle) · 2 exponential t² · 3 logarithmic 2t − t²
//     4 trapezoid (gain = slope; flat tops) · 5 antitrapezoid (2t − trapezoid: folds once gain > 2)
//     6 asymmetric fold · 7 continuous curve t^gain (> 1 expo, < 1 log)
//   o0 folded ramp → trapezoid: flat-topped bars · o1 antisine on an osc: hard edges, flat middle
//   o2 expo-curved H/V ramps into .hv(0): a four-pointed star · o3 S-curve contrast on voronoi
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

ramps().r().fold(6, () => time * 0.05).waveshape(4, 6).color(1, 0.6, 0.2).out(o0)

osc(10, 0.05, 1).waveshape(1).out(o1)

gradient(0).waveshape(7, () => 2 + Math.sin(time * 0.5)).hv(0).fold(3).color(0.4, 0.9, 1).out(o2)

voronoi(5, 0.3, 0.3).waveshape(0).waveshape(0).out(o3)

render()
