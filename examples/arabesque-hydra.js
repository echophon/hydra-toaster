// arabesque × Hydra.
//   o0 osc(…).mask(arabesque): the osc shows only through the points, so each point takes the osc's colour where it is
//   o1 inside a shrinking loop: monitor → .spin(0, 0.97) → × 0.9 → .vidicon(o1, 0, 0); old frames shrink toward
//      the centre, so each point leaves a streak pointing inward
//   o2 .strip(o2, 1, 0.25) after .scrollY(0.3): a strip chart of one row of the figure (0.2 below the centre), written
//      at the bottom and moving up 1 px a frame. Each point keeps its height in arabesque and only moves sideways, so
//      the points on that row draw their paths as slanted lines, wrapping at the field's edges (ratio slower here: 1/2000)
//   o3 a colour loop with .crosstalk(c, −c, −c, c, c, −c): every pass turns the hue a little, so the sideways trails
//      behind the red points turn magenta, then blue, as they fade
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 480, 5, 0.75, 0.23)

osc(20, 0.03, 1.3).mask(arabesque(360, r, 0.3, 3, 1, 1, 0.006, 0.5, 2)).out(o0)

arabesque(240, r, 0.3, 3, 1, 1, 0.003, 0, 1.5).color(0.4, 0.9, 1)
  .add(monitor(o1, 0.001, 4).spin(0, 0.97).color(0.9, 0.9, 0.9)).vidicon(o1, 0, 0).out(o1)

arabesque(360, tonic(1 / 2000, 5, 0.75, 0.23), 0.3, 3, 1, 1, 0.005, 0.5, 2).color(1, 0.8, 0.4).scrollY(0.3).strip(o2, 1, 0.25).out(o2)

const c = 0.08
arabesque(240, r, 0.3, 3, 1, 1, 0.004, 0, 1.5).color(1, 0.2, 0.1)
  .add(src(o3).color(0.9, 0.9, 0.9)).crosstalk(c, -c, -c, c, c, -c).vidicon(o3, 0, 0).out(o3)

render()
