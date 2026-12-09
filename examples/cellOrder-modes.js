// cellOrder modes — o0 the order cycling 0 → 6 every 2 s (5 waterfall · 6 column snake) (raw pattern, greys = arrival order)
//   o1 sub toggling: 0 = each cell switches whole, 1 = a bar runs through each cell (snake)
//   o2 the grid size changing (2 × 2 → 16 × 12, raster) · o3 the random seed changing every second
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = (rate = 8, ph = 0) => () => Math.min(1, Math.max(0, 1.2 * tri(time / rate + ph) - 0.1))

cellOrder(8, 6, () => Math.floor(time / 2) % 7).out(o0)
A().layer(B().matte(cellOrder(6, 4, 1, () => Math.floor(time / 4) % 2), t(4), 0.01)).out(o1)
cellOrder(() => 2 + 2 * (Math.floor(time / 1.5) % 8), () => 2 + 1.5 * (Math.floor(time / 1.5) % 8), 2).out(o2)
A().layer(B().matte(cellOrder(24, 14, 0, 0, () => Math.floor(time)), 0.5, 0.001)).out(o3)

render()
