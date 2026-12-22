// scrolls — a scroll generator's motion paths as per-frame functions, for any float argument in Hydra.
//   const m = hydraToaster.scrolls(mode, speed, depth)  → m.x, m.y (centred on 0, ±depth)
//   modes: 'H' 'V' 'HV' drift · 'O' orbit · 'PP' bounce · 'C' eased square · 'J' rosette
//          'R' smooth random · 'RH' held random
//   Patch them into ramps' phase offsets (scrolling moves the ramps), or into anything else:
//   .fold(n, m.x), .rotate(m.y), .scroll(m.x, m.y), scanOsc(…), .color(…)
//   o0 'O' orbit · o1 'PP' bounce · o2 'C' eased square · o3 'J' rosette + an 'RH' dot
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const { scrolls } = hydraToaster
// A dot cut from moved ramps (hv circle + inverted key). Like Hydra's own shape(), it is
// oval on a wide frame; the 'O' and 'J' paths correct their own aspect
const dot = (m, size, col) => ramps(0, 1, 0, 0, m.x, m.y).hv(0, 2).key(size, -40).color(...col)
// A background whose fold phase follows the same path's y
const field = (m, col) => ramps(0, 1, 45).b().fold(3, m.y).color(...col)

const o = scrolls('O', 0.15, 0.3)
field(o, [0.1, 0.15, 0.3]).add(dot(o, 0.02, [1, 0.8, 0.3])).out(o0)

const pp = scrolls('PP', 0.2, 0.4)
field(pp, [0.25, 0.1, 0.2]).add(dot(pp, 0.02, [0.4, 1, 0.6])).out(o1)

const c = scrolls('C', 0.12, 0.3)
field(c, [0.1, 0.25, 0.15]).add(dot(c, 0.02, [1, 0.4, 0.8])).out(o2)

const j = scrolls('J', 0.05, 0.4), rh = scrolls('RH', 1.5, 0.4)
field(j, [0.2, 0.2, 0.1]).add(dot(j, 0.015, [0.4, 0.8, 1])).add(dot(rh, 0.01, [1, 1, 1])).out(o3)

render()
