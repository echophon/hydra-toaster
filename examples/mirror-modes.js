// mirror modes — the four directions on one image (a ramp pair as colour + a shape, so
// orientation is readable: red grows rightward, green downward).
//   o0 h 1: keeps left of the axis · o1 h −1: keeps right
//   o2 v 1: keeps top · o3 h and v together, h and v signs cycling every 2 s
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const img = () => gradient(0).add(shape(3, 0.2, 0.01).scroll(0.2, 0.15).color(0, 0, 1))
const ax = () => 0.5 + 0.2 * Math.sin(time * 0.5)

img().mirror(ax, 0.5, 1, 0).out(o0)
img().mirror(ax, 0.5, -1, 0).out(o1)
img().mirror(0.5, ax, 0, 1).out(o2)

img().mirror(0.5, 0.5, [1, -1, -1, 1], [1, 1, -1, -1]).out(o3)

render()
