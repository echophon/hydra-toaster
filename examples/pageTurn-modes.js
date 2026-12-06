// pageTurn modes — o0 angle turning all the way round at t 0.4 · o1 radius sweeping 0.02 → 0.3 at t 0.4
//   o2 back toggling every 2 s: 0 a light solid back · 1 the picture through the paper
//   o3 the source picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.3.0/hydra-toaster.js')

// the moving picture lives in o3 (shown bottom-right): sampler inputs read an output
osc(20, 0.1, 1.2).add(shape(3, 0.3, 0.01).rotate(() => time * 0.3).color(1, 1, 1, 0), 0.6).out(o3)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))

pageTurn(o3, B(), 0.4, () => time * 0.5, 0.08).out(o0)
pageTurn(o3, B(), 0.4, 0.6, () => 0.02 + 0.28 * tri(time / 6)).out(o1)
pageTurn(o3, B(), 0.45, 2.4, 0.12, () => Math.floor(time / 2) % 2).out(o2)

render()
