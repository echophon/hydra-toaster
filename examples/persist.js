// persist / afterglow — phosphor trails that actually fade to black in 8 bits.
//   <light>.persist(prev, kr, kg?, kb?, floor, dither)    keep factor per frame (kg, kb default to kr)
//   <light>.hyperDecay(prev, tau, n, dither, enc, tauG, tauB, nG, nB)   power-law tail (1 + t/τ)^(−n), fps-independent
//   <light>.afterglow(prev, 'P1' | 'P39' | 'P31' | 'P7' | 'P4', dither, tint)   measured phosphor data and colour (note 08)
//   Plain feedback freezes where one frame's loss is under half a step (0.98 → a 25/255 haze).
//   dither 1 adds ±½ step of noise before the store, so the average keeps falling to 0.
//   o0 plain feedback (grey haze) · o1 .persist, same k · o2 P39 green · o3 P7 radar cascade
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Argument groups, spread into the calls so each one shows only what it changes:
const free = [0, 1, 0, 0, 0, 0, 0]          // damp, turns, fx2, fy2, px2, py2, py: one undamped period, one pendulum per axis
const plain = [0, 0, 0, 0, 0, 0, 0, 0]      // shape, modf, am, fm, circ, drive, expo, wheel: pure sines

// A small figure wandering around the quad: every place it has been is a test of the tail
const fig = () => oscillon(3, 2, () => time * 2, () => time * 0.5, 0.25, ...free, ...plain, 120, 1.5, 1, 1,
  () => 0.5 + 0.3 * Math.sin(time * 0.53), () => 0.5 + 0.3 * Math.sin(time * 0.71))

fig().add(src(o0).color(0.98, 0.98, 0.98)).out(o0)
fig().persist(o1, 0.98).out(o1)

oscillon(2, 3, () => time * 2, 0, 0.75, ...free, 0, 5, 0.3, 0, 1, 0, 0, 0, 300, 1.3)
  .phosphor(1.2, 1, 1, 1).afterglow(o2, 'P39').out(o2)       // afterglow recolours: P39 is green

// P7: a blue-white flash on a long yellow-green power-law tail (bright points drop fast, dim ones linger)
whitney(240, () => time * 0.004, 0.45, 1, 0.005, 0.3, 2).afterglow(o3, 'P7').out(o3)

render()
