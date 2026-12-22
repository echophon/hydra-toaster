// grain × Hydra.
//   o0 grain before thresh: a dithered threshold (the edge breaks into stochastic dots, like a halftone)
//   o1 grain as a modulation source: modulate by noise that is white in space and time (shimmer)
//   o2 grain inside .persist: the noise averages out over the trail (a long exposure of grain)
//   o3 grain + tube in a camera loop: the noise floor sets where the pattern breaks up
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
fps = 30

shape(100, 0, 1.5).grain(0.15).thresh(0.5, 0).color(1, 0.6, 0.3).out(o0)

osc(20, 0.05, 1.2).modulate(solid(0.5, 0.5, 0).grain(0.3), 0.02).out(o1)

shape(4, 0.4, 0.01).rotate(() => time * 0.3).color(0.4, 0.8, 1).grain(0.3, 0, 1).mult(shape(4, 0.4, 0.01).rotate(() => time * 0.3))
  .persist(o2, 0.95).out(o2)

monitor(o3, 0.002, 8).spin(0.698, 0.99).color(1.1, 1.1, 1.1).tube(0.9, 0.85, 1.5).grain(() => 0.02 + 0.02 * Math.sin(time * 0.3))
  .add(shape(100, 0.08, 0.05).scrollX(0.2).color(1, 0.6, 0.2)).vidicon(o3, 0, 0).out(o3)

render()
