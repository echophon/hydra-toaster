// crosstalk × Hydra — a color function: chain it anywhere, most usefully inside a feedback loop.
//   o0 rainbow smoke: src(o0).modulate(noise).scale() feedback with the antisymmetric coupling (c = 0.06), fed a red
//      dot: each pass turns the hue a little, so the smoke is red where new and cycles through the spectrum as it drifts
//   o1 the same loop with Hydra's .hue(0.017) (≈ the same 6° a pass) instead: hue() keeps saturation, crosstalk mixes
//      linearly, so where its colours meet they cancel toward grey
//   o2 a Hydra kaleidoscope regress (rotate, scale, kaleid) with the coupling: rainbow rings fall inward
//   o3 the antisymmetric matrix applied once to an osc, c swinging −0.3 ↔ 0.3: a linear hue turn (with c = 0 the osc as is)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const dot = () => shape(100, 0.05, 0.02).scroll(() => 0.25 * Math.sin(time * 0.4), () => 0.2 * Math.cos(time * 0.3)).color(0.6, 0, 0)

src(o0).modulate(noise(3, 0.05), 0.004).scale(1.004)
  .crosstalk(0.06, -0.06, -0.06, 0.06, 0.06, -0.06).color(0.97, 0.97, 0.97)
  .add(dot()).vidicon(o0, 0, 0).out(o0)
src(o1).modulate(noise(3, 0.05), 0.004).scale(1.004)
  .hue(0.017).color(0.97, 0.97, 0.97)
  .add(dot()).vidicon(o1, 0, 0).out(o1)

src(o2).rotate(0.005).scale(0.97).kaleid(6).crosstalk(0.08, -0.08, -0.08, 0.08, 0.08, -0.08).color(0.96, 0.96, 0.96)
  .add(shape(3, 0.06, 0.02).scrollX(0.25).rotate(() => time * 0.2).color(0.5, 0, 0)).vidicon(o2, 0, 0).out(o2)

const c = () => 0.3 * Math.sin(time * 0.3), m = () => -c()
osc(10, 0.03, 1.2).crosstalk(c, m, m, c, c, m).out(o3)

render()
