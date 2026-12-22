// wipePattern modes — the parameters one at a time, shown as the raw grey pattern
// (posterized into 12 contours, so each contour is one moment of the wipe).
//   o0 shape cycling 0 → 17, one every 3 s · o1 the sweep pivot stepping round the edges and corners
//   o2 rep stepping 1 → 4 (eye) · o3 angle turning slowly (triangle)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const contours = (p) => p.posterize(12, 1).color(1, 0.6, 0.3)

contours(wipePattern(() => Math.floor(time / 3) % 18)).out(o0)
contours(wipePattern(16, 0, 1, [0, 0.5, 1, 1, 1, 0.5, 0, 0].fast(2 / 3), [0, 0, 0, 0.5, 1, 1, 1, 0.5].fast(2 / 3))).out(o1)
contours(wipePattern(14, 0, [1, 2, 3, 4].fast(2 / 3))).out(o2)
contours(wipePattern(9, () => time * 0.2)).out(o3)

render()
