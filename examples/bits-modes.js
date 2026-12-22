// bits modes — on a 2D ramp (gradient(0): x in red, y in green), one argument at a time.
//   o0 order 0 → 5 (identity, swaps, reversed), 1.5 s each · o1 op 1 AND / 2 OR / 3 XOR with mask 5
//   o2 XOR with the mask counting 0 → 7 · o3 alu op 0 → 7 between the ramp and a radial ramp
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

gradient(0).bits([0, 1, 2, 3, 4, 5].fast(4 / 3)).out(o0)

gradient(0).bits(0, [1, 2, 3].fast(4 / 3), 5).out(o1)

gradient(0).bits(0, 3, [0, 1, 2, 3, 4, 5, 6, 7].fast(2)).out(o2)

gradient(0).alu(shape(100, 0, 1.5), [0, 1, 2, 3, 4, 5, 6, 7].fast(4 / 3)).out(o3)

render()
