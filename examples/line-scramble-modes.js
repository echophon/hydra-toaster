// lineScramble modes — on a 2D ramp, so each line's offset shows as a jump in red.
//   o0 mode 0, depth sweeping 0 → 1 (fixed seed) · o1 mode 1 shear, depth sweeping −0.5 → 0.5
//   o2 mode 2 line delay, the key changing every half second · o3 lines: 16 → 240 coarse to fine
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

gradient(0).lineScramble(0, () => 0.5 + 0.5 * Math.sin(time * 0.5), 0, 1, 60).out(o0)
gradient(0).lineScramble(1, () => 0.5 * Math.sin(time * 0.5), 0, 0, 60).out(o1)
gradient(0).lineScramble(2, 0.1, 0, () => Math.floor(time * 2), 60).out(o2)
gradient(0).lineScramble(0, 0.8, 0, 2, [16, 32, 60, 120, 240]).out(o3)

render()
