// scanBeam × Hydra — a src function that reads a texture: Hydra shapes the art before it and the raster after it.
//   o0 the art, all Hydra: an osc kaleidoscope, bent by noise and turning slowly
//   o1 scanBeam → .colorize(): the lines fold and their light adds, so the colorizer's top levels mark the folds
//      (colour after the scan slices the beam's light, not the art's)
//   o2 scanBeam → .scroll(0.5, 0.5).kaleid(6): coord functions after a src move the finished raster, so the
//      lines themselves fold into a six-fold rosette (kaleid folds around the corner; the scroll recentres it)
//   o3 scanBeam → .afterglow(o3, 'P7'): lines waving through the bend leave the radar phosphor's yellow-green tails
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(40, 0.02, 0).scroll(0.5, 0.5).kaleid(4).modulate(noise(1.5, 0.03), 0.08).rotate(() => time * 0.05)
  .mult(shape(100, 0.65, 0.15))
  .out(o0)

scanBeam(o0, 100, 0.7, () => 0.07 + 0.03 * Math.sin(time * 0.1), 1.2, 0, 1, 1.2, 1.3).colorize().out(o1)

scanBeam(o0, 80, 0.9, 0.04, 1, 0.03, 1.5, 1.2, 1).color(0.5, 0.8, 1).scroll(0.5, 0.5).kaleid(6).out(o2)

scanBeam(o0, 60, 0.75, 0.08, 1.5, 0.03, 1, 1, 0.9).afterglow(o3, 'P7').out(o3)

render()
