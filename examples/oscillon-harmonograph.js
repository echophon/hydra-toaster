// oscillon as a harmonograph — two damped pendulums drawing one decaying figure (19th c.; Goold 1909).
//   oscillon(fx, fy, phase, rot, size, damp, turns, fx2, fy2, px2, py2, py,
//            shape, modf, am, fm, circ, drive, expo, wheel, n, beam, dwell, gain, cx, cy)
//   Pendulum group (after size): damp, turns, fx2, fy2, px2, py2, py.
//   x = e^(−damp·u)(sin(2π·fx·u + phase) + sin(2π·fx2·u + px2))/2, y likewise with fy, py, fy2, py2; u = 0 … turns.
//   dwell 0 = pen on paper (default), 1 = light pendulum (open shutter: the slow centre burns in).
//   o0 ink, px2 drifting · o1 light, near-unison detune · o2 2:3 rotary · o3 same as o0, as light
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Argument groups, spread into the calls so each one shows only what it changes:
const plain = [0, 0, 0, 0, 0, 0, 0, 0]      // shape, modf, am, fm, circ, drive, expo, wheel: pure sines

const drift = () => 0.3 + time * 0.05
oscillon(2, 3, 0, 0, 0.9, 0.3, 6, 3, 2, drift, 0.9, 1.5708, ...plain, 560, 1.5, 0).phosphor(1.6, 1, 0.9, 0.75).out(o0)

oscillon(2, 3, 0, 0, 0.9, 0.25, 7, 2.01, 3.005, () => time * 0.1, 0, 1.5708, ...plain, 720, 1.2, 1, 0.5)
  .phosphor(1, 0.25, 1, 0.35).out(o1)

oscillon(3, 2, 0, 0, 0.9, 0.3, 6, 2, 3, 1, () => 0.5 + time * 0.04, 1.5708, ...plain, 560, 1.2, 0.3, 0.8)
  .phosphor(1.2, 1, 0.45, 0.2).out(o2)

oscillon(2, 3, 0, 0, 0.9, 0.3, 6, 3, 2, drift, 0.9, 1.5708, ...plain, 560, 1.5, 1, 0.5)
  .phosphor(1, 0.3, 0.5, 1).out(o3)

render()
