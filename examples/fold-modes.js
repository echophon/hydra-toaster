// fold modes — each parameter of .fold / .foldBy on its own.
//   o0 freq stepping 0.5 (passthrough) → 1 → 2 → 4 → 8 → 16 (five cascaded doublers), on a ramp
//   o1 phase: rings scroll outward seamlessly · o2 spread 1: luma → R, G, B at freq, /2, /4
//   o3 foldBy with fm: an osc CV pushes the frequency up and down across the frame
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

ramps().r().fold([0.5, 1, 2, 4, 8, 16]).out(o0)

shape(100, 0, 1.5).fold(6, () => -time * 0.25).color(1, 0.7, 0.3).out(o1)

shape(100, 0, 1.5).fold(() => 6 + 2 * Math.sin(time * 0.3), 0, 1).out(o2)

ramps().r().foldBy(osc(2, 0.1).rotate(Math.PI / 2), 0, 6, () => 0.8 * Math.sin(time * 0.5)).color(0.4, 0.9, 1).out(o3)

render()
