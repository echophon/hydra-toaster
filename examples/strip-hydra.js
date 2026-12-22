// strip × Hydra — a colour function that writes this chain's colour at the band into prev: whatever comes before it
// picks what is recorded; whatever comes after acts on the whole record again every frame, so colour goes before it.
//   o0 a chart recorder: an oscillon Lissajous (5:4, phase drifting, beam σ 4 px) → .scrollX(−0.5) puts its centre
//      column at the band, so the record (2 px a frame, leftward) traces where the figure crosses the centre line
//   o1 the circular photo-finish, recorded in polar space: the subject .unwrap()ped (columns = angle, rows = radius
//      0.08 at the top … 0.6 at the bottom) → .strip(o1, 1, 0.75): rows move down, the 0.08 ring written at the top
//   o2 o1 → .wrap(): rows back to rings, so the newest ring sits at the centre and older rings move outward; the
//      turning bar draws a two-armed spiral, the colour wheel its turning hues
//   o3 a diagonal strip (angle 0.375, px √2 = one pixel right and one up, so nothing is resampled: the record moves
//      up-right from a slit through the centre) of a noise-bent voronoi, coloured by a hue that turns with time
//      before the strip, so each moment keeps the colour it was written in
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

oscillon(5, 4, () => time * 0.15, 0, 0.8, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 256, 4).phosphor(2, 0.4, 1, 0.5)
  .scrollX(-0.5).strip(o0, 2).out(o0)

const A = [0.5, 0.5, 0.08, 0.6, 1]
osc(40, 0.02, 1.4).rotate(() => time * 0.1).color(0.45, 0.45, 0.45)
  .add(shape(4, 0.8, 0.01).scale(1, 0.025, 1).rotate(() => time * 0.3).color(0.45, 0.45, 0.45))
  .unwrap(...A).strip(o1, 1, 0.75).out(o1)
src(o1).wrap(...A).out(o2)

const hue = (k) => () => 0.6 + 0.4 * Math.sin(time * 0.2 + k)
voronoi(4, 0.2, 0.2).modulate(noise(2, 0.05), 0.1).color(hue(0), hue(2.1), hue(4.2))
  .strip(o3, Math.SQRT2, 0.375, 0.5, 2).out(o3)

render()
