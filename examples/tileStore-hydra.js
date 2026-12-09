// tileStore × Hydra — prev is a chain and tex any output, so the grid can feed itself.
//   o0 recursion: each new still includes the grid itself (tex = its own output, a live inset on top)
//   o1 the stored grid fades a little each frame: the newest still is brightest, so the order shows
//   o2 .mirror after tileStore: a Multi 4 folded into a mirrored strip
//   o3 the live picture: the wheel on a tumbling DVE, pixelated like the Toaster's framestore
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const { counter, gate } = hydraToaster
const wheel = () => osc(12, 0.05, 1.1).kaleid(6).rotate(() => time * 0.2)
const P = [0, () => time * 0.6, 0, 2, 0, 0, 0.9]
solid(0.08, 0.08, 0.12).layer(wheel().persp(...P).mask(perspMatte(...P, 2))).pixelate(184, 240).out(o3)

tileStore(o0, src(o0), 2, counter(gate('strobe', 60), 4, { pulse: true })).layer(src(o3).mask(shape(4, 0.12, 0.005))).out(o0)
tileStore(o3, src(o1).color(0.99, 0.99, 0.99), 3, counter(gate('strobe', 30), 9)).out(o1)
tileStore(o3, src(o2), 2, counter(gate('strobe', 60), 4)).mirror(0.5, 0.5, 1, 0).out(o2)

render()
