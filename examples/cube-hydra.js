// cube × Hydra — o0 lit faces: each face's chain is darkened by how far it has turned from the viewer
//   (a per-face color() driven by the same angles) · o1 a drop shadow from the silhouette, offset
//   o2 a feedback cube: every face shows this output's last frame, so cubes nest inside cubes
//   o3 faces carrying transitions in progress (a wipe and a matte), then the Toaster pixelation
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// one picture on one face · P = [rx, ry, rz, dist, x, y, s, depth]
const face = (i, picture, P) => picture.cubeFace(i, ...P).mask(cubeMatte(i, ...P))

const P = [0.35, () => time * 0.5, 0, 2.5, 0, 0, 0.5, 1]

// brightness of a face that starts a quarter turn (Math.PI / 2) or more away from the viewer
const lit = (away) => () => 0.35 + 0.65 * Math.max(0, Math.cos(time * 0.5 - away))
const front = lit(0), right = lit(Math.PI / 2), back = lit(Math.PI), left = lit(-Math.PI / 2)
solid(0.08, 0.08, 0.12)
  .layer(face(0, osc(20, 0.1, 1.2).color(front, front, front), P))
  .layer(face(1, voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3).color(right, right, right), P))
  .layer(face(2, noise(3, 0.2).color(0.3, 0.8, 1).color(back, back, back), P))
  .layer(face(3, shape(4, 0.5, 0.01).repeat(3, 2).color(0.9, 0.9, 0.3).color(left, left, left), P))
  .out(o0)

osc(30, 0.02, 0.5).color(0.3, 0.3, 0.4)
  .mult(cubeMatte(-1, 0.35, () => time * 0.5, 0, 2.5, 0.04, 0.06, 0.5, 1).color(0.6, 0.6, 0.6).invert())
  .layer(face(0, osc(20, 0.1, 1.2), P))
  .layer(face(1, voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3), P))
  .layer(face(2, noise(3, 0.2).color(0.3, 0.8, 1), P))
  .layer(face(3, shape(4, 0.5, 0.01).repeat(3, 2).color(0.9, 0.9, 0.3), P))
  .out(o1)

const R = [() => time * 0.31, () => time * 0.43, 0, 3, 0, 0, 0.55, 1]
osc(8, 0.05, 1.4).color(0.4, 0.4, 0.6)
  .layer(face(0, src(o2), R))
  .layer(face(1, src(o2), R))
  .layer(face(2, src(o2), R))
  .layer(face(3, src(o2), R))
  .layer(face(4, src(o2), R))
  .layer(face(5, src(o2), R))
  .out(o2)

const k = () => 0.5 + 0.45 * Math.sin(time * 0.8)
solid(0.08, 0.08, 0.12)
  .layer(face(0, osc(20, 0.1, 1.2).wipe(voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3), k, 3, 0.02, 0, 1, 0.5, 0.5, 0.04), P))
  .layer(face(1, noise(3, 0.2).color(0.3, 0.8, 1).layer(shape(4, 0.5, 0.01).repeat(3, 2).color(0.9, 0.9, 0.3).matte(noise(3, 0.2), k, 0.05)), P))
  .layer(face(2, osc(20, 0.1, 1.2), P))
  .layer(face(3, voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3), P))
  .pixelate(184, 240)
  .out(o3)

render()
