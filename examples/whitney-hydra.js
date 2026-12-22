// whitney × Hydra — a source like osc(): use it as light, as a modulator, inside a loop, or tiled.
//   o0 as a modulator: osc stripes displaced by the figure's light, so the spiral shows only as a bend in the field
//   o1 inside a zoom loop: monitor → .spin(0.004, 1.015) → × 0.9 → .vidicon(o1, 0, 0); each frame's points are
//      magnified and turned a little, so every point leaves a spiral trail outward
//   o2 .repeat(2, 2): four copies in lockstep (a coordinate stage; equal counts keep the figure round, unequal squash it)
//   o3 .colorize(): the Scanimate colorizer bands the film-curved light, so each dot gets a hot core in one colour
//      and a glow ring in another
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 1200, 6, 0.75, 0.23)

osc(30, 0.01, 0.8).modulate(whitney(240, r, 0.45, 1, 0.008, 1, 2), 0.02).out(o0)

whitney(240, r, 0.4, 1, 0.003, 0, 1.5).color(0.5, 0.8, 1)
  .add(monitor(o1, 0.001, 4).spin(0.004, 1.015).color(0.9, 0.9, 0.9)).vidicon(o1, 0, 0).out(o1)

whitney(180, r, 0.45, 1, 0.006, 0.5, 2).repeat(2, 2).color(1, 0.7, 0.3).out(o2)

whitney(180, r, 0.45, 1, 0.005, 0.5, 2).colorize().out(o3)

render()
