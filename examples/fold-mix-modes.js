// foldMix modes — A a radial ramp, B slow diagonal osc stripes, one argument at a time.
//   o0 stages stepping 1 → 6, 3 s each (avg): more rings, each bent more
//   o1 centre sweeping 0 → 1 (4 stages, avg): where the rectifier folds
//   o2 mode stepping avg → add → sub, 3 s each (4 stages)
//   o3 B's level sweeping 0 → 1 (B·k, 4 stages, avg): k 0 is a plain doubler cascade
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const A = () => shape(100, 0, 1.5)
const B = () => osc(4, 0.02).rotate(0.6)

A().foldMix(B(), [1, 2, 3, 4, 5, 6].fast(2 / 3), 0).color(1, 0.7, 0.3).out(o0)

A().foldMix(B(), 4, [0, 1, 2].fast(2 / 3)).color(0.4, 0.7, 1).out(o2)

A().foldMix(B(), 4, 0, () => 0.5 + 0.5 * Math.sin(time * 0.3)).color(0.4, 1, 0.6).out(o1)

const k = () => 0.5 + 0.5 * Math.sin(time * 0.3)
A().foldMix(B().color(k, k, k), 4, 0).color(1, 0.5, 0.9).out(o3)

render()
