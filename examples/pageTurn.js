// pageTurn — a page turn on a cylinder: tex curls off, revealing the chain under (with a contact shadow).
//   pageTurn(tex, under, t, angle, radius, back)   angle = direction the curl travels toward
//   o0 the classic peel from the bottom-right corner (angle 0.6) · o1 see-through back (back 1),
//   peeled from the left (angle π) · o2 a large radius from the top: a slow roll · o3 the source picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

// the moving picture lives in o3 (shown bottom-right): sampler inputs read an output
osc(20, 0.1, 1.2).add(shape(3, 0.3, 0.01).rotate(() => time * 0.3).color(1, 1, 1, 0), 0.6).out(o3)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = (rate = 8, ph = 0) => () => Math.min(1, Math.max(0, 1.2 * tri(time / rate + ph) - 0.1))

pageTurn(o3, B(), t(), 0.6, 0.08).out(o0)
pageTurn(o3, B(), t(), Math.PI, 0.1, 1).out(o1)
pageTurn(o3, B(), t(), -Math.PI / 2, 0.25).out(o2)

render()
