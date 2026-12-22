// unwrap × Hydra — .unwrap and its inverse .wrap are coord functions: Hydra's own coord functions placed between
// them act in polar space. The last coord function in a chain acts first, so X.unwrap(A).scrollX(s).wrap(A) turns X.
//   o0 .wrap as a polar-coordinates effect: osc() across x becomes 12 coloured spokes, a rotated osc becomes rings
//      drifting slowly across them
//   o1 o2 pushed in and out in six lobes: .modulateScrollY by an osc, between .unwrap and .wrap
//   o2 the Hydra source for o1 and o3: osc modulated by noise
//   o3 a circular strip chart: each frame .scrollY between unwrap/wrap pushes the image out one pixel, and a small
//      disc of o2 is laid at the centre, so o2's centre over time grows outward like tree rings. monitor() reads it
//      bilinear, and .vidicon(o3, 0, 0) rounds stochastically: a sub-pixel move in plain 8-bit feedback stalls
//      (most in the diagonals, so the rings grow as squares)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const A = [0.5, 0.5, 0, 1.1, 1]   // centre, radius 0 → 1.1 (past the corners), one turn
const B = [0.5, 0.5, 0, 1.4, 1]   // the same with room for the lobes: beyond r1 the scroll would fract() back to the centre

osc(24 * Math.PI, 0, 1.5).mult(osc(30, 0.03, 0).rotate(Math.PI / 2).color(0.6, 0.6, 0.6).add(solid(0.4, 0.4, 0.4))).wrap(0.5, 0.5, 0, 0.6, 1).out(o0)

src(o2).unwrap(...B).modulateScrollY(osc(12 * Math.PI, 0.03), 0.06).wrap(...B).out(o1)

osc(20, 0.01, 1.1).modulate(noise(3, 0.03), 0.3).out(o2)

monitor(o3, 0, 1).unwrap(...A).scrollY(() => -1 / (1.1 * height)).wrap(...A).vidicon(o3, 0, 0)
  .layer(src(o2).mask(shape(100, 0.04, 0.01).scale(1, () => height / width, 1))).out(o3)

render()
