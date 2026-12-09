// tbar — the Toaster's Auto button: a T-bar position 0 → 1 that runs at the Toaster's own speeds.
//   hydraToaster.tbar(dur, { curve, mode, hold, go })
//   dur: 'wipe' 49 fields · 'push' 54 · 'fade' 64 · 'trj' 88 · 'fire' 113 · 'shatter' 158 · 'cube' 213 ·
//        'spin' 372 · 'sheep' 670 (Medium speed, 59.94 fields/s) · or a number of seconds
//   o0 'wipe': a bar wipe at the Toaster's pace · o2 'cube': the Cube transition
//   o3 'push': slats pushing o1 off, revealing osc · o1 the picture being pushed
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const { tbar } = hydraToaster
const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const hold = { hold: 2 }

A().wipe(B(), tbar('wipe', hold), 0, 0.01).out(o0)

const turn = tbar('cube', hold)
const ry = () => turn() * Math.PI / 2
const P = [0, ry, 0, 2, 0, 0, 0.8]
solid(0.08, 0.08, 0.12).layer(A().cubeFace(0, ...P).mask(cubeMatte(0, ...P)))
  .layer(B().cubeFace(1, ...P).mask(cubeMatte(1, ...P))).out(o2)

B().out(o1)
slats(o1, A(), tbar('push', hold), 1, 0, 1).out(o3)

render()
