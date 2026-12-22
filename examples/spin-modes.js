// spin modes — one argument at a time, on a grid of dots (Hydra's shape() is already stretched by the
// canvas aspect; spin turns the dots as rigid shapes, where rotate() would shear them).
//   o0 angle · o1 zoom 0.5 → 2 · o2 the centre (cx, cy) orbiting · o3 inside feedback: each pass spins a little
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const grid = () => shape(100, 0.25, 0.01).repeat(4, 4).mult(shape(4, 0.9, 0.01)).color(0.5, 0.9, 1)

grid().spin(() => time * 0.4).out(o0)
grid().spin(0, () => Math.pow(2, Math.sin(time * 0.6))).out(o1)
grid().spin(() => time * 0.5, 1, () => 0.5 + 0.25 * Math.cos(time * 0.3), () => 0.5 + 0.25 * Math.sin(time * 0.3)).out(o2)
shape(4, 0.1, 0.01).scrollX(0.2).color(1, 0.6, 0.2).add(src(o3).spin(0.05, 0.98).color(0.985, 0.985, 0.985)).vidicon(o3, 0, 0).out(o3)

render()
