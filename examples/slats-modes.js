// slats modes — o0 the mode cycling 0 → 3 every 4 s (n 3) · o1 n stepping 1 → 12 (squeeze)
//   o2 dir flipping every 4 s (push, n 4) · o3 the source picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.2.0/hydra-toaster.js')

// the moving picture lives in o3 (shown bottom-right): sampler inputs read an output
osc(20, 0.1, 1.2).add(shape(3, 0.3, 0.01).rotate(() => time * 0.3).color(1, 1, 1, 0), 0.6).out(o3)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
const t4 = () => Math.min(1, Math.max(0, 1.2 * tri(time / 4) - 0.1))

slats(o3, B(), t4, 3, 0, () => Math.floor(time / 4) % 4).out(o0)
slats(o3, B(), 0.5, () => 1 + Math.floor(time) % 12, 0, 0).out(o1)
slats(o3, B(), t4, 4, () => Math.floor(time / 4) % 2, 1).out(o2)

render()
