// wipe — the broadcast pattern wipe (Grass Valley wipe solid), normalised so t 0 → 1 runs edge to edge.
//   a.wipe(b, t, shape, soft, angle, rep, cx, cy, border, br, bg, bb)
//   shapes: 0 bar · 1 box · 2 diamond · 3 circle · 4 clock · 5 star · 6 cross · 7 barn door · 8 vee
//   o0 a soft bar wipe at 30° · o1 a circle iris with a white border band
//   o2 a star in a 3 × repeat with a gold border · o3 a clock wipe
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = [0, 1].fast(0.5).smooth(0.8)

A().wipe(B(), t, 0, 0.08, 0.52).out(o0)
A().wipe(B(), t, 3, 0.01, 0, 1, 0.5, 0.5, 0.04).out(o1)
A().wipe(B(), t, 5, 0.02, 0, 3, 0.5, 0.5, 0.06, 1, 0.8, 0.2).out(o2)
A().wipe(B(), t, 4, 0.005).out(o3)

render()
