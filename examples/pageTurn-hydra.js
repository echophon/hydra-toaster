// pageTurn × Hydra — o0 under is a live, modulated chain (the next "page" is moving)
//   o1 two turns: o1 turns the page off o0's result, at a different angle and phase
//   o2 the turn's result pixelated + posterized (an early-DVE look) · o3 the source picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.2.0/hydra-toaster.js')

// the moving picture lives in o3 (shown bottom-right): sampler inputs read an output
osc(20, 0.1, 1.2).add(shape(3, 0.3, 0.01).rotate(() => time * 0.3).color(1, 1, 1, 0), 0.6).out(o3)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = (rate = 8, ph = 0) => () => Math.min(1, Math.max(0, 1.2 * tri(time / rate + ph) - 0.1))

pageTurn(o3, noise(3, 0.2).modulate(osc(6, 0.1), 0.3).colorama(0.2), t(), 0.6, 0.08).out(o0)
pageTurn(o0, B(), t(8, 0.3), 2.4, 0.06, 1).out(o1)
pageTurn(o3, B(), t(), -0.9, 0.12).pixelate(160, 120).posterize(6, 1).out(o2)

render()
