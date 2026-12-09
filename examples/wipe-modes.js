// wipe modes — the parameters one at a time.
//   o0 shape cycling 0 → 17 every 4 s (one full wipe per shape) · o1 border width sweeping 0 → 0.15 (box)
//   o2 rep stepping 1 → 4 (diamond) · o3 angle turning and the centre circling (vee)
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
const t4 = () => Math.min(1, Math.max(0, 1.2 * tri(time / 4) - 0.1))

A().wipe(B(), t4, () => Math.floor(time / 4) % 18, 0.01, 0, 1, 0.5, 0.5, 0.03).out(o0)
A().wipe(B(), 0.5, 1, 0.01, 0, 1, 0.5, 0.5, () => 0.15 * tri(time / 6), 1, 1, 1).out(o1)
A().wipe(B(), 0.5, 2, 0.01, 0, () => 1 + Math.floor(time / 2) % 4).out(o2)
A().wipe(B(), 0.5, 8, 0.01, () => time * 0.5, 1, () => 0.5 + 0.2 * Math.cos(time), () => 0.5 + 0.2 * Math.sin(time)).out(o3)

render()
