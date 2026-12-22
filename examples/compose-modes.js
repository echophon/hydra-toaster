// compose modes — four of the twelve, with alpha keys (key 0) so the two shapes stay coloured.
//   A = orange square, B = blue circle, overlapping.
//   o0 3 A over B · o1 5 A in B (A only where B is) · o2 7 A out B (A with B cut away) · o3 11 xor
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const A = () => shape(4, 0.5, 0.01).rotate(() => time * 0.2).scrollX(-0.08).key(0.5, 64).color(1, 0.55, 0.2)
const B = () => shape(100, 0.45, 0.01).scrollX(0.1).key(0.5, 64).color(0.2, 0.6, 1)

A().compose(B(), 3, 0).out(o0)
A().compose(B(), 5, 0).out(o1)
A().compose(B(), 7, 0).out(o2)
A().compose(B(), 11, 0).out(o3)

render()
