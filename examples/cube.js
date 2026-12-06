// cubeFace + cubeMatte — the Toaster Cube: pictures on the faces of a box turned in 3-D.
//   pic.cubeFace(face, rx, ry, rz, dist, x, y, s, depth) · cubeMatte(face, …same) keys it (−1 = silhouette)
//   faces 0 front · 1 right · 2 back · 3 left · 4 top · 5 bottom
//   o0 the transition: A on the front turns away as B comes in on the right (ry 0 → π/2), shrinking mid-turn
//   o1 four sources round a spinning box · o2 a tumbling cube with six different sources
//   o3 a vertical cube flip: the top face (C) rolls down to the front (rx 0 → π/2, depth 1/aspect)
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
const k = () => Math.min(1, Math.max(0, 1.2 * tri(time / 8) - 0.1))   // 0 → 1 → 0, held at the ends
const ease = () => 0.5 - 0.5 * Math.cos(Math.PI * k())

const turn = [0, () => ease() * Math.PI / 2, 0, 2, 0, 0, () => 1 - 0.38 * Math.sin(ease() * Math.PI), 1]
cube(bg(), [[0, A], [1, B]], turn).out(o0)

const spin = [0.35, () => time * 0.6, 0, 2.5, 0, 0, 0.5, 1]
cube(bg(), [[0, A], [1, B], [2, C], [3, D]], spin).out(o1)

const tumble = [() => time * 0.37, () => time * 0.53, () => time * 0.21, 3, 0, 0, 0.45, 1]
cube(bg(), [[0, A], [1, B], [2, C], [3, D], [4, E], [5, Fz]], tumble).out(o2)

const roll = [() => ease() * Math.PI / 2, 0, 0, 2, 0, 0, () => 1 - 0.3 * Math.sin(ease() * Math.PI), () => height / width]
cube(bg(), [[0, A], [4, C]], roll).out(o3)

render()
