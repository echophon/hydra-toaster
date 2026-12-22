// cube modes — o0 depth sweeping 0.05 → 2 (a thin card ↔ a long box) while it turns
//   o1 dist sweeping 1.2 → 6: strong perspective → nearly flat · o2 x, y offsets circling + s pulsing
//   o3 which face is which: cubeMatte(i) coloured per face (front red, right green, back blue,
//      left yellow, top cyan, bottom magenta), on the silhouette cubeMatte(−1) in grey
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// one picture on one face · P = [rx, ry, rz, dist, x, y, s, depth]
const face = (i, picture, P) => picture.cubeFace(i, ...P).mask(cubeMatte(i, ...P))

const box = (P) => solid(0.08, 0.08, 0.12)
  .layer(face(0, osc(20, 0.1, 1.2), P))
  .layer(face(1, voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3), P))
  .layer(face(2, noise(3, 0.2).color(0.3, 0.8, 1), P))
  .layer(face(3, shape(4, 0.5, 0.01).repeat(3, 2).color(0.9, 0.9, 0.3), P))
  .layer(face(4, gradient(1), P))
  .layer(face(5, osc(6, 0.05, 0).kaleid(6).color(1, 0.3, 0.6), P))

box([0.3, () => time * 0.5, 0, 2.5, 0, 0, 0.45, [0.05, 2].fast(0.5).smooth()]).out(o0)
box([0.3, () => time * 0.5, 0, [1.2, 6].fast(0.5).smooth(), 0, 0, 0.45, 1]).out(o1)
box([0.3, () => time * 0.5, 0.2, 2.5, () => 0.25 * Math.cos(time * 0.7), () => 0.2 * Math.sin(time * 0.7), () => 0.3 + 0.1 * Math.sin(time * 2), 1]).out(o2)

const P = [() => time * 0.3, () => time * 0.45, 0, 3, 0, 0, 0.5, 1]
cubeMatte(-1, ...P).color(0.15, 0.15, 0.15)
  .add(cubeMatte(0, ...P).color(1, 0, 0))
  .add(cubeMatte(1, ...P).color(0, 1, 0))
  .add(cubeMatte(2, ...P).color(0, 0, 1))
  .add(cubeMatte(3, ...P).color(1, 1, 0))
  .add(cubeMatte(4, ...P).color(0, 1, 1))
  .add(cubeMatte(5, ...P).color(1, 0, 1))
  .out(o3)

render()
