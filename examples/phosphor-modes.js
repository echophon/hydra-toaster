// phosphor modes — one argument at a time.
//   o0 k 0.3 → 4 on a 3:2 Lissajous: from a faint line to a trace with white-hot turning points
//   o1 the tint (r, g, b) melting round P1 green → P11 blue → amber → P4 white, 6 s each (k 1.5)
//   o2 the curve itself: linear light rising 0 → 4 left to right through the amber tint (1, .55, .15):
//      red saturates first, then green (blue never catches up): dark brown → orange → yellow
//   o3 k 0.5 → 5 with a red tint (1, .3, .1) on a harmonograph: the dense centre burns through orange to yellow-white first
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const plain = [0, 0, 0, 0, 0, 0, 0, 0]      // shape, modf, am, fm, circ, drive, expo, wheel: pure sines

oscillon(3, 2, () => time * 0.2, 0, 0.75).phosphor([0.3, 4].fast(0.16).smooth()).out(o0)

// Four tints, one every 6 s, each array a colour channel: P1 green, P11 blue, amber, P4 white
oscillon(5, 4, () => time * 0.2, 0, 0.75)
  .phosphor(1.5,
    [0.25, 0.3, 1, 1].fast(1 / 3).smooth(),
    [1, 0.5, 0.55, 1].fast(1 / 3).smooth(),
    [0.35, 1, 0.15, 1].fast(1 / 3).smooth())
  .out(o1)

gradient().r().color(4, 4, 4).phosphor(1, 1, 0.55, 0.15).out(o2)

oscillon(2, 3, 0, 0, 0.85, 0.25, 5, 3, 2, () => 0.3 + time * 0.04, 0.9, 1.5708, ...plain, 512, 1.4, 1, 0.5)
  .phosphor([0.5, 5].fast(0.13).smooth(), 1, 0.3, 0.1).out(o3)

render()
