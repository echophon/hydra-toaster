// wipePattern — the .wipe pattern generator as a grey src, for .matte: coord functions now warp the edge.
//   wipePattern(shape, angle, rep, cx, cy)   grey = when each pixel switches (dark first)
//   shapes: 0 bar · 1 box · 2 diamond · 3 circle · 4 clock · 5 star · 6 cross · 7 barn door · 8 vee ·
//           9 triangle · 10 pentagon · 11 hexagon · 12 heart · 13 keyhole · 14 eye · 15 rounded box ·
//           16 sweep · 17 fan   (sweep and fan pivot on cx, cy: put it on an edge or corner)
//   o0 a heart iris · o1 a keyhole with a 16-level Toaster soft edge
//   o2 a single sweep from the top-left corner · o3 the raw heart pattern, posterized into contours
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = (rate = 8, ph = 0) => () => Math.min(1, Math.max(0, 1.2 * tri(time / rate + ph) - 0.1))

A().layer(B().matte(wipePattern(12), t(), 0.01)).out(o0)
A().layer(B().matte(wipePattern(13), t(), 0.15, 0, 16)).out(o1)
A().layer(B().matte(wipePattern(16, 0, 1, 0, 0), t(), 0.01)).out(o2)
wipePattern(12).posterize(10, 1).color(1, 0.6, 0.3).out(o3)

render()
