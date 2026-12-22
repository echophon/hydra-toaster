// oscillon modes — the control groups one at a time. Each output walks three controls in turn, 12 s each:
// a control glides from its rest value out and back as the next one starts.
//   oscillon(fx, fy, phase, rot, size, damp, turns, fx2, fy2, px2, py2, py,
//            shape, modf, am, fm, circ, drive, expo, wheel, n, beam, dwell, gain, cx, cy)
//   o0 pendulums on 2:3 with second pendulums 3:2 over 3 turns: px2 turns once round and back (the figure re-knots) ·
//      damp 0 → 0.45 → 0 (the 3 turns spiral inward) · dwell 1 → 0 → 1 (light, slow turns glow → ink, even weight)
//   o1 waveform on 3:2: shape 0 → 3 → 0 (sine → triangle → saw → square: corners sharpen, square jumps go faint) ·
//      circ 0 → 1 → 0 (the XY figure bends into a polar rosette) · beam 1.2 → 5 → 1.2 px (the spot widens)
//   o2 modulation on 2:3, modulator at 6 cycles per period: am 0 → 0.5 → 0 (the outline ripples in and out) ·
//      fm 0 → 0.08 → 0 (the path wobbles along itself) · drive 0 → 3 → 0 (tanh: the figure squares off at the edges)
//   o3 exposure on 1:2: expo 0 → 1 → 0 (the drifting phase fans one curve into a translucent sheet) ·
//      wheel always on (Laposky's R/B/G filter wheel: colour sectors sweep the figure) ·
//      beam 1.2 → 3.5 → 1.2 px (the line softens and widens)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Three controls take turns, 12 s each: every array has three steps and one of them is the peak
const turns = (...steps) => steps.fast(1 / 6).smooth()
const ph = () => time * 0.2

// Argument groups, spread into the calls:
const free = [0, 1, 0, 0, 0, 0, 0]          // damp, turns, fx2, fy2, px2, py2, py: one undamped period, one pendulum per axis
const plain = [0, 0, 0, 0, 0, 0, 0, 0]      // shape, modf, am, fm, circ, drive, expo, wheel: pure sines

oscillon(2, 3, ph, 0, 0.65, turns(0, 0.45, 0), 3, 3, 2, turns(2 * Math.PI, 0, 0), 0.9, 1.5708, ...plain, 384, 1.4, turns(1, 1, 0), 0.6)
  .phosphor(1.4, 1, 0.8, 0.5).out(o0)

oscillon(3, 2, ph, 0, 0.6, ...free, turns(3, 0, 0), 0, 0, 0, turns(0, 1, 0), 0, 0, 0, 256, turns(1.2, 1.2, 5))
  .phosphor(1.2).out(o1)

oscillon(2, 3, ph, 0, 0.6, ...free, 0, 6, turns(0.5, 0, 0), turns(0, 0.08, 0), 0, turns(0, 0, 3), 0, 0, 256)
  .phosphor(1.2, 0.3, 0.5, 1).out(o2)

oscillon(1, 2, () => time * 0.1, 0, 0.65, ...free, 0, 0, 0, 0, 0, 0, turns(1, 0, 0),
  () => 0.001 + time * 0.03, 320, turns(1.2, 1.2, 3.5))
  .phosphor(1.3, 1, 1, 1).out(o3)

render()
