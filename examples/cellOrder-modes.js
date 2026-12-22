// cellOrder modes — o0 the order cycling 0 → 6 every 2 s (5 waterfall · 6 column snake) (raw pattern, greys = arrival order)
//   o1 sub toggling: 0 = each cell switches whole, 1 = a bar runs through each cell (snake)
//   o2 the grid size changing (2 × 2 → 16 × 12, raster) · o3 the random seed changing every second
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)

cellOrder(8, 6, [0, 1, 2, 3, 4, 5, 6]).out(o0)
A().layer(B().matte(cellOrder(6, 4, 1, [0, 1].fast(0.5)), [0, 1].smooth(0.8).offset(0.4), 0.01)).out(o1)
cellOrder([2, 4, 6, 8, 10, 12, 14, 16].fast(4 / 3), [2, 3.5, 5, 6.5, 8, 9.5, 11, 12.5].fast(4 / 3), 2).out(o2)
A().layer(B().matte(cellOrder(24, 14, 0, 0, () => Math.floor(time)), 0.5, 0.001)).out(o3)

render()
