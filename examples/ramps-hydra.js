// ramps × Hydra — ramps as a signal source for built-ins (and the other way round).
//   o0 ramps as a modulate() source: mirrored, curved ramps bend an osc symmetrically about the centre
//   o1 coordinate functions before ramps: kaleid() + rotate() turn the angled ramp into a star,
//      posterize() steps it, colorama() colours it
//   o2 two ramps through diff() (analog XOR) and mult(osc): a woven pattern
//   o3 ramps(…, edge 1) under modulateScale(osc) and pixelate(): mirror edges keep it seamless
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(20, 0.05, 1.2).modulate(ramps(2, 2), () => 0.3 * Math.sin(time * 0.4)).out(o0)

ramps(1, 1, 45).kaleid(2).rotate(() => time * 0.1).b().posterize(60, 1).mult(o0,8.5).out(o1)

ramps(1, 1, 0).diff(ramps(0, 1, 90).rotate(() => 0.3 * Math.sin(time * 0.2)).scale(1.3))
  .mult(osc(40, 0.05, 1)).out(o2)

ramps(0, 1, 30, 1).modulateScale(osc(4, 0.05), 0.6).pixelate(48, 27).fold(2, () => time * 0.1)
  .color(1, 0.6, 0.9).out(o3)

render()
