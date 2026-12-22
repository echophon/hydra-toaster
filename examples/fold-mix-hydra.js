// foldMix × Hydra.
//   o0 B = the A picture itself, rotated: voronoi folded against a turned copy of itself
//   o1 as a modulator: the cascade's output displaces a ramp's bars
//   o2 B = a modulate()d noise: fold lines ride a warped field (sub)
//   o3 then lumaHue: each fold band gets its own hue (add, centre 0)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const v = () => voronoi(5, 0.1, 0.3)
v().foldMix(v().rotate(() => time * 0.03), 3, 0).color(0.8, 0.6, 1).out(o0)

ramps().r().fold(4).modulate(shape(100, 0, 1.5).foldMix(osc(3, 0.02), 3, 0), 0.1).color(1, 0.6, 0.3).out(o1)

gradient().r().foldMix(noise(2, 0.03).modulate(osc(3, 0.02), 0.3), 4, 2).color(0.4, 0.8, 1).out(o2)

shape(100, 0, 1.5).foldMix(osc(5, 0.02).rotate(1), 3, 1, 0).lumaHue(0, 1, 1, 1).out(o3)

render()
