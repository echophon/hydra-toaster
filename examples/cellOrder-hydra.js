// cellOrder × Hydra — the pattern is an ordinary chain, so built-ins reshape it.
//   o0 mirror: a box snake from both sides · o1 modulate: a torn, wobbling snake
//   o2 the Fairlight Disintegrate: one random time per pixel (nx, ny = width, height)
//   o3 repeat(2, 2) + colorama: four spirals as a picture, not a wipe
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = [0, 1].fast(0.5).smooth(0.8)

A().layer(B().matte(cellOrder(8, 6, 1).mirror(0.5, 0.5, 1, 0), t, 0.01)).out(o0)
A().layer(B().matte(cellOrder(8, 6, 1).modulate(noise(3, 0.3), 0.05), t, 0.02)).out(o1)
A().layer(B().matte(cellOrder(() => width, () => height, 0, 0), t, 0.001)).out(o2)
cellOrder(8, 6, 4).repeat(2, 2).colorama(() => 0.1 * time % 1).out(o3)

render()
