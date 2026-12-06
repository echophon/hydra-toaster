// cube modes — o0 depth sweeping 0.05 → 2 (a thin card ↔ a long box) while it turns
//   o1 dist sweeping 1.2 → 6: strong perspective → nearly flat · o2 x, y offsets circling + s pulsing
//   o3 which face is which: cubeMatte(i) coloured per face (front red, right green, back blue,
//      left yellow, top cyan, bottom magenta), on the silhouette cubeMatte(−1) in grey
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.3.0/hydra-toaster.js')

const bg = () => solid(0.08, 0.08, 0.12)
// layer one chain per face: front-facing faces never overlap, so the order does not matter
// P = [rx, ry, rz, dist, x, y, s, depth]
const cube = (base, faces, P) => faces.reduce((acc, [i, pic]) => acc.layer(pic().cubeFace(i, ...P).mask(cubeMatte(i, ...P))), base)
const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const C = () => noise(3, 0.2).color(0.3, 0.8, 1)
const D = () => shape(4, 0.5, 0.01).repeat(3, 2).color(0.9, 0.9, 0.3)
const E = () => gradient(1)
const Fz = () => osc(6, 0.05, 0).kaleid(6).color(1, 0.3, 0.6)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
const all = [[0, A], [1, B], [2, C], [3, D], [4, E], [5, Fz]]

cube(bg(), all, [0.3, () => time * 0.5, 0, 2.5, 0, 0, 0.45, () => 0.05 + 1.95 * tri(time / 8)]).out(o0)
cube(bg(), all, [0.3, () => time * 0.5, 0, () => 1.2 + 4.8 * tri(time / 8), 0, 0, 0.45, 1]).out(o1)
cube(bg(), all, [0.3, () => time * 0.5, 0.2, 2.5, () => 0.25 * Math.cos(time * 0.7), () => 0.2 * Math.sin(time * 0.7), () => 0.3 + 0.1 * Math.sin(time * 2), 1]).out(o2)

const P = [() => time * 0.3, () => time * 0.45, 0, 3, 0, 0, 0.5, 1]
const COLS = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [0, 1, 1], [1, 0, 1]]
COLS.reduce((acc, c, i) => acc.add(cubeMatte(i, ...P).color(...c)), cubeMatte(-1, ...P).color(0.15, 0.15, 0.15)).out(o3)

render()
