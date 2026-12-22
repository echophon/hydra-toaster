// waveshape modes — transfer curves plotted: x is the input level, the bright line is the output
// level (white = 1 at the top). The plot is itself a chain: ramps → waveshape → diff(V ramp) → key.
//   o0 all eight modes in turn, 2 s each (gain 3) · o1 the same modes on a folded radial ramp
//   o2 mode 4 trapezoid, gain sweeping 1 → 8 · o3 mode 7 curve, gain sweeping 0.25 → 4
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const plot = (m, g) => ramps().r().waveshape(m, g).diff(ramps().g().invert()).key(0.015, -40)
const MODE = [0, 1, 2, 3, 4, 5, 6, 7]

plot(MODE, 3).color(0.4, 1, 0.7).out(o0)
shape(100, 0, 1.5).fold(2).waveshape(MODE, 3).out(o1)
plot(4, () => 4.5 + 3.5 * Math.sin(time * 0.5)).color(1, 0.6, 0.2).out(o2)
plot(7, () => Math.pow(4, Math.sin(time * 0.5))).color(0.4, 0.7, 1).out(o3)

render()
