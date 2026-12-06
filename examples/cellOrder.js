// cellOrder — a grey arrival time per cell: matrix and block wipes through .matte.
//   cellOrder(nx, ny, order, sub, seed)   order 0 random · 1 snake · 2 raster · 3 diagonal · 4 spiral
//   o0 a snake wipe (SMPTE 301) · o1 a clockwise spiral inward (SMPTE 310)
//   o2 a random block dissolve (the Toaster's blocks) · o3 the spiral pattern itself
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.2.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = (rate = 8, ph = 0) => () => Math.min(1, Math.max(0, 1.2 * tri(time / rate + ph) - 0.1))

A().layer(B().matte(cellOrder(8, 6, 1), t(), 0.01)).out(o0)
A().layer(B().matte(cellOrder(8, 6, 4), t(), 0.01)).out(o1)
A().layer(B().matte(cellOrder(32, 18, 0, 0), t(), 0.001)).out(o2)
cellOrder(8, 6, 4).out(o3)

render()
