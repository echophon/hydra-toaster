// wipePattern modes — the parameters one at a time, shown as the raw grey pattern
// (posterized into 12 contours, so each contour is one moment of the wipe).
//   o0 shape cycling 0 → 17, one every 3 s · o1 the sweep pivot stepping round the edges and corners
//   o2 rep stepping 1 → 4 (eye) · o3 angle turning slowly (triangle)
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const contours = (p) => p.posterize(12, 1).color(1, 0.6, 0.3)
const pivots = [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]]
const pv = (k) => () => pivots[Math.floor(time / 3) % 8][k]

contours(wipePattern(() => Math.floor(time / 3) % 18)).out(o0)
contours(wipePattern(16, 0, 1, pv(0), pv(1))).out(o1)
contours(wipePattern(14, 0, () => 1 + Math.floor(time / 3) % 4)).out(o2)
contours(wipePattern(9, () => time * 0.2)).out(o3)

render()
