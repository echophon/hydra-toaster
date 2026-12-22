// ruttEtra × Hydra — a src function that reads a texture: Hydra shapes the terrain before it and the raster after it.
//   o0 the source, all Hydra: a five-fold osc kaleidoscope bent by noise, so its stripes are ridges for the lines to climb
//   o1 ruttEtra → .colorize(): the colorizer slices the line light, so crossings (where light adds) take the top level
//   o2 ruttEtra → .spin(): a coord function after the src turns the finished raster, lines and relief together
//      (spun before, in o0, the terrain would turn under level lines)
//   o3 ruttEtra → .phosphor(1.2, P1 green): the summed line light through a phosphor's curve 1 − e^(−k·light), so
//      where lines cross and add they saturate to bright green instead of clipping to white
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(30, 0.005, 0).scroll(0.5, 0.5).kaleid(5).modulate(noise(1.5, 0.012), 0.15)
  .out(o0)

ruttEtra(o0, 70, 0.12, 1.2, 1.1, 0.03).colorize().out(o1)

ruttEtra(o0, 50, 0.2, 1.4, 1.2, 0.02).color(1, 0.75, 0.4).spin(() => 0.25 * Math.sin(time * 0.08), 1.15).out(o2)

ruttEtra(o0, 40, 0.2, 1.8, 1.2, 0.03).phosphor(1.2, 0.3, 1, 0.35).out(o3)

render()
