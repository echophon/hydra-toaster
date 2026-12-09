// slats × Hydra — bg is any chain, so the revealed side can move too.
//   o0 a true push: B scrolls in (scrollX) exactly as the picture pushes off
//   o1 squeeze-off trails: bg is this output's own last frame, zoomed slightly
//   o2 blinds, then kaleid + colorama · o3 the source picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

// the moving picture lives in o3 (shown bottom-right): sampler inputs read an output
osc(20, 0.1, 1.2).add(shape(3, 0.3, 0.01).rotate(() => time * 0.3).color(1, 1, 1, 0), 0.6).out(o3)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = (rate = 8, ph = 0) => () => Math.min(1, Math.max(0, 1.2 * tri(time / rate + ph) - 0.1))
const tp = t()

slats(o3, B().scrollX(() => tp() - 1), tp, 1, 0, 1).out(o0)
slats(o3, src(o1).scale(1.01).brightness(-0.01), t(), 5, 1, 0).out(o1)
slats(o3, B(), t(), 6, 0, 3).kaleid(4).colorama(0.1).out(o2)

render()
