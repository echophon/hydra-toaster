// tube modes — transfer curves plotted (input level across, output level up), one argument at a time.
//   o0 gamma 0.4 → 1.6 · o1 contrast 0.5 → 2.5 · o2 knee 0.3 → 1 (the soft ceiling) · o3 invert 0 → 1
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// the curve: bright where |tube(x) − level| < 0.012, level rising upward
const curve = (...P) => gradient(0).r().tube(...P).diff(gradient(0).g().invert()).thresh(0.012, 0).invert()

curve([0.4, 1.6].fast(0.38).smooth(), 1, 1).color(0.4, 1, 0.7).out(o0)
curve(1, 1, [0.5, 2.5].fast(0.38).smooth()).color(1, 0.6, 0.2).out(o1)
curve(1, [0.3, 1].fast(0.38).smooth(), 1.3).color(0.4, 0.7, 1).out(o2)
curve(1, 1, 1, 0, [0, 1].fast(0.38).smooth()).color(1, 0.5, 0.9).out(o3)

render()
