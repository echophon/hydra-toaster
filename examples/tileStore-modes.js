// tileStore modes — o0 n stepping 2 → 3 → 4 every 8 s (the count follows)
//   o1 idx −1: every 4 s the grid freezes for 4 s while the counter keeps going
//   o2 tiles walked by hand, [0, 1, 2, 3].fast(2): a live tile moving round, no gate
//   o3 the live picture
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const { counter, gate } = hydraToaster
// the live picture: a turning wheel with a drifting square (o3)
osc(12, 0.05, 1.1).kaleid(6).rotate(() => time * 0.2)
  .layer(solid(1, 0.8, 0.3).mask(shape(4, 0.15, 0.01).scroll(() => 0.3 * Math.sin(time * 0.7), () => 0.2 * Math.cos(time * 0.5))))
  .out(o3)

tileStore(o3, src(o0), [2, 3, 4].fast(0.25), counter(gate('strobe', 30), [4, 9, 16].fast(0.25))).out(o0)
const c = counter(gate('strobe', 45), 9)
tileStore(o3, src(o1), 3, () => (Math.floor(time / 4) % 2 ? -1 : c())).out(o1)
tileStore(o3, src(o2), 2, [0, 1, 2, 3].fast(2)).out(o2)

render()
