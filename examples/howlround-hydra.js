// howlround × Hydra — a src, so it chains like osc().
//   o0 the source · o1 howlround then modulateScale: the fan rippled by an osc zoom field
//   o2 howlround then lumaHue (colorize): each brightness step of the fan gets its own hue
//   o3 as a modulator: an osc displaced by the howlround field
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(5, 0.15, 0.01).rotate(() => time * 0.3).color(0.4, 0.8, 1)
  .add(osc(20, 0.1, 1).mult(shape(100, 0.06, 0.01).scroll(() => 0.3 * Math.sin(time * 0.5), -0.3))).out(o0)

howlround(o0, 1.05, 0.9, 0.25, 0.02).modulateScale(osc(4, 0.1), 0.4).out(o1)

howlround(o0, 1.03, 0.92, 0.2).lumaHue(() => time * 0.05, 3, 1, 1).out(o2)

osc(30, 0.05, 1.2).modulate(howlround(o0, 1.05, 0.9, 0.25), 0.2).out(o3)

render()
