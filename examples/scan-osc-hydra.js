// scanOsc × Hydra — a beam-time oscillator in built-in chains.
//   o0 three H-locked sines in R, G, B (color + add): an RGB moiré
//   o1 kaleid() + colorama() on a V-locked raster: coordinate functions before a src work as for osc
//   o2 modulateScrollX by a V-locked sine: each line slips sideways, like a drifting h-sync
//   o3 blend() with an osc, then posterize()
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

scanOsc(5, 0, 1).color(1, 0, 0).add(scanOsc(5.5, 0, 1).color(0, 1, 0)).add(scanOsc(6, 0, 1).color(0, 0, 1)).out(o0)

scanOsc(() => 4 / 64 + 0.002 * Math.sin(time * 0.2), 64, 2, 1).kaleid(6).colorama(0.3).out(o1)

shape(5, 0.4, 0.01).repeat(2, 2).color(1, 0.8, 0.3)
  .modulateScrollX(scanOsc(() => 3 / 48 + 0.001 * Math.sin(time), 48, 2, 0), 0.1).out(o2)

scanOsc(3 / 32, 32, 2, 0).blend(osc(20, 0.1, 1), 0.5).posterize(4, 1).out(o3)

render()
