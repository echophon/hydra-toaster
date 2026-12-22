// pathStreak × Hydra — a src that streaks any texture: a figure of this package in, Hydra and package stages out.
//   o0 the figure: an oscillon Lissajous (3:2) whose phase drifts slowly, through .phosphor
//   o1 pathStreak (zoom −0.45 + rotate 0.1: log spirals, fade 1) → .color(10) → .colorize(), centre orbiting:
//      fade 1 ramps each trail from full light to black, and the colorizer after the streak slices that ramp into
//      flat colour bands (colorized before the streak, the bands would blur into one smooth trail); the sharp figure
//      is added on top
//   o2 pathStreak in a feedback loop: each pass streaks the last frame outward and turns it (zoom −0.05,
//      rotate 0.01) at gain 0.92 and adds the figure at 0.4, so trails stream out of the figure like a warp field
//   o3 strobed (7 exposures along a zoom + turn) → .scroll(0.5, 0.5).kaleid(6): coord functions after the src fold
//      the finished exposure into a six-fold rosette (the scroll recentres kaleid, which folds around the corner)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

oscillon(3, 2, () => time * 0.1, 0, 0.55).phosphor(1.5, 1, 0.75, 0.4).out(o0)

const cx = () => 0.5 + 0.12 * Math.cos(time * 0.1), cy = () => 0.5 + 0.12 * Math.sin(time * 0.1)
pathStreak(o0, 96, -0.45, 0.1, 0, 0, 1, 0, cx, cy).color(10, 10, 10).colorize([
  [0.04, 0.01, 0.15, 0.05, 0.50],
  [0.12, 0.02, 0.55, 0.10, 0.70],
  [0.25, 0.02, 0.95, 0.25, 0.40],
  [0.45, 0.03, 1.00, 0.65, 0.15],
  [0.70, 0.03, 1.00, 1.00, 0.80],
], [0, 0, 0.03]).add(src(o0)).out(o1)

src(o0).color(0.4, 0.4, 0.4)
  .add(pathStreak(o2, 24, -0.05, 0.01, 0, 0, 0).color(0.92, 0.92, 0.95))
  .vidicon(o2, 0, 0)
  .out(o2)

pathStreak(o0, 64, -0.4, 0.06, 0, 0, 0.4, 7).color(3, 5, 10).scroll(0.5, 0.5).kaleid(6).out(o3)

render()
