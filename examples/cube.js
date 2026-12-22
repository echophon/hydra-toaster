// cubeFace + cubeMatte — the Toaster Cube: pictures on the faces of a box turned in 3-D.
//   pic.cubeFace(face, rx, ry, rz, dist, x, y, s, depth) · cubeMatte(face, …same) keys it (−1 = silhouette)
//   faces 0 front · 1 right · 2 back · 3 left · 4 top · 5 bottom
//   o0 the transition: A on the front turns away as B comes in on the right (ry 0 → π/2), shrinking mid-turn
//   o1 four sources round a spinning box · o2 a tumbling cube with six different sources
//   o3 a vertical cube flip: the top face (C) rolls down to the front (rx 0 → π/2, depth 1/aspect)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// one picture on one face · P = [rx, ry, rz, dist, x, y, s, depth]
const face = (i, picture, P) => picture.cubeFace(i, ...P).mask(cubeMatte(i, ...P))

// 0 → 1 → 0 on the Toaster's Cube timing, for the two transitions
const t = hydraToaster.tbar('cube')

const turn = [0, () => t() * Math.PI / 2, 0, 2, 0, 0, () => 1 - 0.38 * Math.sin(t() * Math.PI), 1]
solid(0.08, 0.08, 0.12)
  .layer(face(0, osc(20, 0.1, 1.2), turn))
  .layer(face(1, voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3), turn))
  .out(o0)

const spin = [0.35, () => time * 0.6, 0, 2.5, 0, 0, 0.5, 1]
solid(0.08, 0.08, 0.12)
  .layer(face(0, osc(20, 0.1, 1.2), spin))
  .layer(face(1, voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3), spin))
  .layer(face(2, noise(3, 0.2).color(0.3, 0.8, 1), spin))
  .layer(face(3, shape(4, 0.5, 0.01).repeat(3, 2).color(0.9, 0.9, 0.3), spin))
  .out(o1)

const tumble = [() => time * 0.37, () => time * 0.53, () => time * 0.21, 3, 0, 0, 0.45, 1]
solid(0.08, 0.08, 0.12)
  .layer(face(0, osc(20, 0.1, 1.2), tumble))
  .layer(face(1, voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3), tumble))
  .layer(face(2, noise(3, 0.2).color(0.3, 0.8, 1), tumble))
  .layer(face(3, shape(4, 0.5, 0.01).repeat(3, 2).color(0.9, 0.9, 0.3), tumble))
  .layer(face(4, gradient(1), tumble))
  .layer(face(5, osc(6, 0.05, 0).kaleid(6).color(1, 0.3, 0.6), tumble))
  .out(o2)

const roll = [() => t() * Math.PI / 2, 0, 0, 2, 0, 0, () => 1 - 0.3 * Math.sin(t() * Math.PI), () => height / width]
solid(0.08, 0.08, 0.12)
  .layer(face(0, osc(20, 0.1, 1.2), roll))
  .layer(face(4, noise(3, 0.2).color(0.3, 0.8, 1), roll))
  .out(o3)

render()
