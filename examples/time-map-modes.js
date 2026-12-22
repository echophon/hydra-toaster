// timeMap modes — the map's red channel picks a delay per pixel (0 = now, 1 = `depth` frames ago).
//   o0 the recorded source: a horizontal bar sweeping up and down over turning triangles
//   o1 depth 0 → 60 under a horizontal ramp (left = now, right = oldest): as depth grows the right side falls
//      further behind, so the bar tilts and bends and the triangles on the right lag in their turn
//   o2 the ramp posterized into 4 steps: four bands, each a fixed delay (0, 15, 30, 45 frames), with seams between
//   o3 solid(v), v sweeping 0 → 1: one delay for the whole frame, a plain delay line (interpolated between frames)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(3, 0.3, 0.01).spin(() => time * 0.35).repeat(3, 2).color(0.3, 0.5, 0.9)
  .add(shape(4, 1, 0.01).scale(1, 1, 0.06).scrollY(() => 0.4 * Math.sin(time * 0.6)).color(1, 0.7, 0.3))
  .out(o0)
timeHistory.record(o0)

gradient().r().timeMap(() => 30 - 30 * Math.cos(time * 0.2)).out(o1)
gradient().r().posterize(4, 1).timeMap(60).out(o2)
solid(() => 0.5 - 0.5 * Math.cos(time * 0.2)).timeMap(60).out(o3)

render()
