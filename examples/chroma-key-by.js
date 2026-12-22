// chromaKeyBy — chromaKey with the key colour patched in per pixel: the window centre (i0, q0) is
// depth·(cv.rg − ½), so a wipe or a shape decides which colour is keyed where.
//   <chain>.chromaKeyBy(cv, depth, size, fringe)   depth 1 reads cv.rg as toYIQ's (I + ½, Q + ½);
//   a fixed key colour is solid(i0 + .5, q0 + .5) with [i0, q0] = hydraToaster.iqOf(r, g, b)
//   o1 the shot: a green screen with a magenta subject
//   o0 a slow wipe: left of the edge the green is keyed, right of it the magenta subject (blue shows through)
//   o2 a shape: inside the rotating square the subject is keyed, outside it the green
//   o3 cv = gradient(): the key colour varies across the frame like the IQ plane, so one flat colour
//      whose hue turns (iq) is cut out where its chroma sits on screen: the square window orbits
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const { iqOf } = hydraToaster
const keyCol = ([i, q]) => solid(i + 0.5, q + 0.5)
const green = () => keyCol(iqOf(0.1, 0.75, 0.15)), magenta = () => keyCol(iqOf(0.9, 0.25, 0.75))
const shot = () => solid(0.1, 0.75, 0.15).add(noise(3, 0.1).color(0.05, 0.1, 0.05, 0)) // alpha 0: add() sums alpha
  .layer(solid(0.9, 0.25, 0.75).mask(shape(5, 0.35, 0.01).rotate(() => time * 0.1)))
const bg = () => osc(8, 0.03, 0).color(0.25, 0.35, 0.9)

shot().out(o1)

bg()
  .layer(shot().chromaKeyBy(green().layer(magenta().mask(ramps().r().key(() => 0.5 + 0.35 * Math.sin(time * 0.3), 1000))), 1, 0.15, 0.06))
  .out(o0)

bg()
  .layer(shot().chromaKeyBy(green().layer(magenta().mask(shape(4, 0.6, 0.01).rotate(() => time * 0.08))), 1, 0.15, 0.06))
  .out(o2)

bg().layer(solid(0.8, 0.5, 0.2).iq(() => time * 0.05).chromaKeyBy(gradient(), 1, 0.06, 0.02)).out(o3)

render()
