// nam modes — o0 mode 0 (brighter wins) · o1 mode 1 (darker wins)
//   o2 soft sweeping 0 → 0.4: a hard luma switch melting into a crossfade · o3 mode flipping every 2 s
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.3.0/hydra-toaster.js')

const P = () => osc(8, 0.05, 1.2).rotate(0.4)
const Q = () => voronoi(6, 0.4, 0.6).color(0.2, 1, 0.6)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))

P().nam(Q()).out(o0)
P().nam(Q(), 1).out(o1)
P().nam(Q(), 0, () => 0.4 * tri(time / 6)).out(o2)
P().nam(Q(), () => Math.floor(time / 2) % 2).out(o3)

render()
