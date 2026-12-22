// foldChain modes — one argument at a time on a radial ramp.
//   o0 stages stepping 1 → 6, 3 s each (route 0): 1, 2, 4 … 32 rings
//   o1 freq (the input gain) sweeping 0.5 → 1.5 (route 121, 4 stages): rings spread and gather
//   o2 route stepping 1 → 3 → 9 → 27 → 81, 3 s each: the phase moves into stage 1, 2, 3, 4, 5 (5 stages)
//   o3 phase sweeping back and forth with route 7 (+ stage 1, − stage 2)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const r = () => shape(100, 0, 1.5)
const ph = () => time * 0.03

r().foldChain(1, 0, 0, [1, 2, 3, 4, 5, 6].fast(2 / 3)).color(1, 0.7, 0.3).out(o0)

r().foldChain(1, ph, [1, 3, 9, 27, 81].fast(2 / 3), 5).color(0.4, 0.7, 1).out(o2)

r().foldChain(() => 1 + 0.5 * Math.sin(time * 0.3), ph, 121, 4).color(0.4, 1, 0.6).out(o1)

r().foldChain(1, () => 0.3 * Math.sin(time * 0.3), 7, 4).color(1, 0.5, 0.9).out(o3)

render()
