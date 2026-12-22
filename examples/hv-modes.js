// hv modes — the four analog-logic operators on one ramp pair, folded so the iso-lines show.
// curve breathes 0.6…2.4 in all four (curve 2 rounds mode 0's diamond into a circle).
//   o0 mode 0 avg (diamond → circle) · o1 mode 1 min, AND (a cross)
//   o2 mode 2 max, OR (a square) · o3 mode 3 |h − v|, XOR (an X)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const curve = () => 1.5 + 0.9 * Math.sin(time * 0.5)
const shapeOf = (mode, col) => ramps().hv(mode, curve).fold(4, () => -time * 0.1).color(...col)

shapeOf(0, [1, 0.7, 0.3]).out(o0)
shapeOf(1, [0.4, 1, 0.6]).out(o1)
shapeOf(2, [0.4, 0.7, 1]).out(o2)
shapeOf(3, [1, 0.5, 0.9]).out(o3)

render()
