// tileStore modes — o0 n stepping 2 → 3 → 4 every 8 s (the count follows)
//   o1 idx −1: every 4 s the grid freezes for 4 s while the counter keeps going
//   o2 tiles walked by hand, () => Math.floor(time) % 4: a live tile moving round, no gate
//   o3 the live picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const { counter, gate } = hydraToaster
// the live picture: a turning wheel with a drifting square (o3)
osc(12, 0.05, 1.1).kaleid(6).rotate(() => time * 0.2).layer(solid(1, 0.8, 0.3).mask(shape(4, 0.15, 0.01).scrollX(() => 0.3 * Math.sin(time * 0.7)).scrollY(() => 0.2 * Math.cos(time * 0.5)))).out(o3)

const n = () => 2 + Math.floor(time / 8) % 3
tileStore(o3, src(o0), n, counter(gate('strobe', 30), () => n() * n())).out(o0)
const c = counter(gate('strobe', 45), 9)
tileStore(o3, src(o1), 3, () => (Math.floor(time / 4) % 2 ? -1 : c())).out(o1)
tileStore(o3, src(o2), 2, () => Math.floor(time) % 4).out(o2)

render()
