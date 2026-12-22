// spin × Hydra — a coord function, so chain order decides what it turns.
//   o0 kaleid → spin: the kaleidoscope turns as one round piece · o1 spin inside modulate: an osc twisted by a spun noise
//   o2 a feedback spiral: spin each pass (aspect-correct, so it stays a true log spiral); .vidicon(o2, 0, 0) only adds
//      the stochastic rounding, so the trail fades all the way to black
//   o3 a lissajous beam spun and zoomed, into .phosphor
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(10, 0.05, 1.3).kaleid(6).spin(() => time * 0.2).out(o0)

osc(30, 0.05, 1).modulate(noise(2, 0.1).spin(() => time * 0.3, 2), 0.2).out(o1)

shape(4, 0.08, 0.01).scrollX(0.25).color(1, 0.6, 0.2).add(src(o2).spin(0.08, 0.97).color(0.96, 0.96, 0.96)).vidicon(o2, 0, 0).out(o2)

oscillon(3, 2, () => time, 0, 0.5).spin(() => time * 0.1, () => 1 + 0.3 * Math.sin(time * 0.7)).phosphor(1.2).out(o3)

render()
