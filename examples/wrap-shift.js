// wrapShift — a comparator plus ramp shifter: fract(x − shift) per channel. On a ramp this scrolls
// the ramp with wrap and keeps the gradient (scroll() moves coordinates; this moves values). On any
// other signal it is a wrap-around waveshaper, the one discontinuous value operator Hydra lacked.
//   <chain>.wrapShift(shift, logic)          logic 0 wrap · 1 comparators combined: R AND, G OR, B XOR
//                                            · 2 raw comparators (step(shift, x) per channel)
//   <chain>.wrapShiftBy(cv, shift, depth, logic)   threshold displaced per pixel by cv's luma
//   o0 a ramp wrapping round · o1 a radial ramp: rings born at the centre
//   o2 logic 1 on three shapes in R, G, B: AND / OR / XOR of their keys · o3 wrapShiftBy an osc
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

ramps().r().wrapShift(() => time * 0.1 % 1).color(1, 0.6, 0.2).out(o0)

shape(100, 0, 1.5).wrapShift(() => time * 0.2 % 1).fold(1).color(0.3, 0.8, 1).out(o1)

shape(4, 0.35, 0.1).scroll(-0.12, -0.05).color(1, 0, 0).add(shape(100, 0.3, 0.1).scroll(0.12, -0.05).color(0, 1, 0))
  .add(shape(3, 0.35, 0.1).scrollY(0.15).color(0, 0, 1))
  .wrapShift(() => 0.3 + 0.25 * Math.sin(time), 1).out(o2)

shape(100, 0, 1.5).wrapShiftBy(osc(6, 0.1).rotate(() => time * 0.1), 0.5, 0.6).color(1, 0.5, 0.8).out(o3)

render()
