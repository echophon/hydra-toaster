// oscillon × Hydra — a src like osc(): coordinate stages reshape the beam, colour stages after it act on its light.
//   o0 .scale(1, 2, 1).wrap() after the source (coordinate stages act right to left: wrap, then scale): the
//      figure's width is spread round the full circle and its height becomes radius, so a 3:2 Lissajous turns into
//      a closed rosette around the centre; then .phosphor (amber)
//   o1 a vortex loop: phosphor FIRST, then + monitor(o1).spin(0.015, 0.985) × 0.88, then .vidicon(o1, 0, 0): the
//      loop sums display values and each pass turns and shrinks the last frame, so old traces swirl inward
//      (phosphor after the sum would compress the trail again every pass)
//   o2 a chart recorder: .scrollX(−0.5).strip(o2, 2) writes the column through the figure's centre each frame (new
//      on the right, 2 px a frame); as the phase drifts, the heights where the 3:2 beam crosses that line draw curves
//   o3 o0 re-used through src(): .halo(o0) adds the faceplate ring, .afterglow(o3, 'P39', 1, 0) the trail, keeping amber
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

oscillon(3, 2, () => time * 0.15, 0, 0.9).scale(1, 2, 1).wrap(0.5, 0.5, 0.05, 0.48).phosphor(2.5, 1, 0.55, 0.15).out(o0)

oscillon(2, 3, () => time * 0.25, 0, 0.5).phosphor(1.3, 0.3, 0.6, 1)
  .add(monitor(o1, 0.001, 4).spin(0.015, 0.985).color(0.88, 0.88, 0.88)).vidicon(o1, 0, 0).out(o1)

oscillon(3, 2, () => time * 0.3, 0, 0.8).phosphor(1.5).scrollX(-0.5).strip(o2, 2).out(o2)

src(o0).halo(o0, 0.03, 0.6).afterglow(o3, 'P39', 1, 0).out(o3)

render()
