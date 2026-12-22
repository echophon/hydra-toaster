// recurse — the Quantel recursive framestore (US 4,163,249): each frame keeps k of the stored picture,
// less where it differs from the live one, so still areas average out and moving ones stay live.
//   live.recurse(src(oN), k, adapt, mode).out(oN)     k = 0.875 · adapt = motion sensitivity
//   mode 0 keeps less where it moves (noise reduction) · 1 keeps more where it moves (motion trails)
//   o0 the live picture with grain · o1 recurse(…, 0.9, 1.5): the grain averages away, the square stays
//   sharp (adapt must sit above the grain, or the grain itself counts as motion)
//   o2 a slow average (k 0.97, adapt 0) · o3 live minus o2: only what moves (the patent's
//   "disappear when stationary"); the square fades out 2 s after it stops
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// The shape moves for 2 s, then stands still for 2 s: a step every 4 s, smoothed over half of it
const x = [0, 0.29, 0.15, -0.21, -0.27, 0.06, 0.3, 0.1].fast(0.5).smooth(0.5).offset(0.25)
const y = [0, 0.17, -0.17, 0.01, 0.17, -0.18, 0.01, 0.17].fast(0.5).smooth(0.5).offset(0.25)
const scene = () => osc(8, 0.02, 0.8).color(0.5, 0.5, 0.6)
  .layer(solid(1, 0.6, 0.3).mask(shape(4, 0.18, 0.01).scroll(x, y)))
const grain = () => noise(300, 0).scroll(() => Math.random(), () => Math.random()).color(0.15, 0.15, 0.15)   // new grain every frame

scene().add(grain(), 1).add(solid(-0.07, -0.07, -0.07)).out(o0)
scene().add(grain(), 1).add(solid(-0.07, -0.07, -0.07)).recurse(src(o1), 0.9, 1.5).out(o1)
scene().recurse(src(o2), 0.97, 0).out(o2)
scene().diff(src(o2)).color(2, 2, 2).out(o3)

render()
