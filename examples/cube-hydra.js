// cube × Hydra — o0 lit faces: each face's chain is darkened by how far it has turned from the viewer
//   (a per-face color() driven by the same angles) · o1 a drop shadow from the silhouette, offset
//   o2 a feedback cube: every face shows this output's last frame, so cubes nest inside cubes
//   o3 faces carrying transitions in progress (a wipe and a matte), then the Toaster pixelation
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
const ry = () => time * 0.5
const P = [0.35, ry, 0, 2.5, 0, 0, 0.5, 1]
// a face turned by angle a from the viewer gets brightness 0.35 + 0.65·max(cos a, 0)
const lit = (pic, a) => () => pic().color(...[0, 1, 2].map(() => () => 0.35 + 0.65 * Math.max(0, Math.cos(a()))))
cube(bg(), [[0, lit(A, ry)], [1, lit(B, () => ry() - Math.PI / 2)], [2, lit(C, () => ry() - Math.PI)], [3, lit(D, () => ry() + Math.PI / 2)]], P).out(o0)

const S = [0.35, ry, 0, 2.5, 0.04, 0.06, 0.5, 1]
cube(osc(30, 0.02, 0.5).color(0.3, 0.3, 0.4).mult(cubeMatte(-1, ...S).color(0.6, 0.6, 0.6).invert()), [[0, A], [1, B], [2, C], [3, D]], P).out(o1)

const R = [() => time * 0.31, () => time * 0.43, 0, 3, 0, 0, 0.55, 1]
cube(osc(8, 0.05, 1.4).color(0.4, 0.4, 0.6), [0, 1, 2, 3, 4, 5].map((i) => [i, () => src(o2)]), R).out(o2)

const k = () => 0.5 + 0.45 * Math.sin(time * 0.8)
cube(bg(), [[0, () => A().wipe(B(), k, 3, 0.02, 0, 1, 0.5, 0.5, 0.04)], [1, () => C().layer(D().matte(noise(3, 0.2), k, 0.05))], [2, A], [3, B]], P)
  .pixelate(184, 240).out(o3)

render()
