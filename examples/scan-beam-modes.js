// scanBeam modes — one argument at a time, all scanning the same lightbox art (o0); scanBeam reads only its luminance.
//   o0 the art: a grid of squares with a disc drifting across it
//   o1 lines 24 ↔ 120: each source line is one beam, so fewer lines = a coarser picture with gaps between the lines
//   o2 amp −0.1 ↔ 0.1 (kx 2): every line bends into two sine periods across the raster, flipping as amp passes 0;
//      where the bend crowds lines together their light adds, where it spreads them the picture thins
//   o3 beam 0.7 ↔ 5 px (gain 1/beam keeps the total light): separate thin lines ↔ one soft continuous picture
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(4, 0.3, 0.01).repeat(3, 2)
  .add(shape(40, 0.22, 0.02).scrollX(() => 0.3 * Math.sin(time * 0.15)))
  .out(o0)

scanBeam(o0, () => 72 + 48 * Math.sin(time * 0.12), 0.8, 0, 1.5, 0, 1, 1, 1).out(o1)

scanBeam(o0, 90, 0.8, () => 0.1 * Math.sin(time * 0.15), 2, 0, 1, 1, 1).color(1, 0.8, 0.4).out(o2)

const beam = () => 2.85 + 2.15 * Math.sin(time * 0.15)
scanBeam(o0, 60, 0.8, 0, 1.5, 0, 1, beam, () => 1 / beam()).color(0.4, 0.9, 1).out(o3)

render()
