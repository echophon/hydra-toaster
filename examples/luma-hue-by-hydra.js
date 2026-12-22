// lumaHueBy × Hydra — after, before and inside built-in functions.
//   o0 inside a feedback loop with a fixed CV (grey outside, white inside a square): an orbiting triangle's
//      trails turn hue only while inside the square (the new figure goes in with .logic(…, 2), a max)
//   o1 after kaleid: the CV is the same kaleid source rotated, so the hue shifts keep the symmetry
//   o2 the CV is a modulate()d osc: warped hue bands over voronoi cells
//   o3 as a modulator: the hue-turned field's r/g displace a ramp
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const cv = solid(0.5, 0.5, 0.5).add(shape(4, 0.5, 0.1).color(0.5, 0.5, 0.5, 0))   // luma ½ outside (no turn), 1 inside
src(o0).scale(1.005).lumaHueBy(cv, 0.06, 0).color(0.98, 0.98, 0.98)
  .logic(shape(3, 0.1, 0.01).rotate(() => time * 0.5)
    .scroll(() => 0.3 * Math.cos(time * 0.3), () => 0.3 * Math.sin(time * 0.3)).color(1, 0.6, 0.2), 2).out(o0)

osc(15, 0.03, 1.4).kaleid(6).lumaHueBy(osc(15, 0.03).kaleid(6).rotate(0.3), 1, 0).out(o1)

voronoi(6, 0.2, 0.3).color(1, 0.5, 0.3).add(osc(5, 0.05, 1), 0.3)
  .lumaHueBy(osc(6, 0.03).modulate(noise(2, 0.05), 0.4), 1.5, 0).out(o2)

ramps().r().fold(4).modulate(noise(2, 0.05).color(1, 0.6, 0.3).lumaHueBy(osc(3, 0.05), 1, 1), 0.15)
  .color(0.4, 0.8, 1).out(o3)

render()
