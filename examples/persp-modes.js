// persp modes — each axis alone (a labelled grid image, so the turn is readable).
//   o0 rx: tilt toward / away (about the horizontal axis) · o1 ry: turn left / right
//   o2 rz: spin in the screen plane, with x, y offsets circling · o3 dist sweeping 0.6 → 4 at ry 0.9:
//      strong perspective → nearly flat
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const card = (...P) => gradient(0)
  .add(shape(4, 0.8, 0.01).invert().color(1, 1, 1, 0))
  .add(shape(3, 0.25, 0.01).color(0, 0, 1, 0))
  .persp(...P).mask(perspMatte(...P, 2))

// card(rx, ry, rz, dist, x, y, s)
solid(0.08, 0.08, 0.12).layer(card(() => 1.2 * Math.sin(time * 0.6), 0, 0, 2, 0, 0, 1)).out(o0)
solid(0.08, 0.08, 0.12).layer(card(0, () => 1.2 * Math.sin(time * 0.6), 0, 2, 0, 0, 1)).out(o1)
solid(0.08, 0.08, 0.12).layer(card(0, 0, () => time * 0.5, 2, () => 0.15 * Math.cos(time), () => 0.15 * Math.sin(time), 0.7)).out(o2)
solid(0.08, 0.08, 0.12).layer(card(0, 0.9, 0, [0.6, 4].fast(2 / 3).smooth(), 0, 0, 0.8)).out(o3)

render()
