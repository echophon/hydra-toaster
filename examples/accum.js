// hydraToaster.accum — an integrator for any float argument: v += rate·dt once per frame, wrapped to [0, wrap)
// (wrap 0 = unbounded). rate is a number or () => …, in units per second.
//   Why: () => time * speed() jumps whenever speed changes (by Δspeed × time, which grows all session).
//   The integral keeps the motion continuous: modulate the speed freely.
//   o0 spin whose speed swings forward and back, continuously · o1 hue cycling via lumaHue
//   o2 a ramp's scroll speed set by a slow sine · o3 the naive () => time * speed version of o0, for comparison
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { accum } = hydraToaster

const speed = () => 2 * Math.sin(time * 0.3)
const spin = accum(speed, 1)
shape(4, 0.5, 0.01).rotate(() => spin() * 2 * Math.PI).color(1, 0.6, 0.2).out(o0)

ramps().r().lumaHue(accum(0.1, 1), 1, 1, 1).out(o1)

ramps(1, 1, 0, 0, accum(() => 0.3 * Math.sin(time * 0.2), 1)).r().fold(4).out(o2)

shape(4, 0.5, 0.01).rotate(() => time * speed() * 2 * Math.PI).color(0.4, 0.7, 1).out(o3)

render()
