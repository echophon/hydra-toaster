// wrapShift modes — on the 2D ramp gradient(0) (x in red, y in green).
//   o0 logic 0, shift sweeping 0 → 1: both ramps wrap at the same threshold
//   o1 logic 2: the raw comparators, a quadrant that moves with shift
//   o2 logic 1: AND (red), OR (green), XOR (blue) of the comparators
//   o3 wrapShiftBy: depth sweeping 0 → 1 with a circle as the per-pixel threshold CV
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const s = () => 0.5 + 0.45 * Math.sin(time * 0.5)
gradient(0).wrapShift(s).out(o0)
gradient(0).wrapShift(s, 2).out(o1)
gradient(0).wrapShift(s, 1).out(o2)
gradient(0).wrapShiftBy(shape(100, 0.3, 0.3), 0.5, () => 0.5 + 0.5 * Math.sin(time * 0.5)).out(o3)

render()
