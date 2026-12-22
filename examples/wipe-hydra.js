// wipe × Hydra — the pattern is fixed to the screen, so the chains around it can do anything.
//   o0 coord functions after .wipe() warp both pictures but not the edge (a steady circle)
//   o1 colour functions after .wipe(): posterize + colorama recolour the whole transition
//   o2 nested: a box wipe inside the B side of a bar wipe (three sources)
//   o3 the Toaster DVE look: a star wipe, pixelated to 184 × 240 and posterized
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = [0, 1].fast(0.5).smooth(0.8)

A().wipe(B(), t, 3, 0.02, 0, 1, 0.5, 0.5, 0.03).modulate(noise(3, 0.3), 0.15).out(o0)
A().wipe(B(), t, 2, 0.1).posterize(4, 1).colorama(() => 0.1 * Math.sin(time * 0.3)).out(o1)
A()
  .wipe(B()
    .wipe(noise(3, 0.2).color(0.3, 0.8, 1), [0, 1].fast(0.5).smooth(0.8).offset(0.5), 1, 0.01, 0.785, 1, 0.5, 0.5, 0.03, 0, 0, 0), t, 0, 0.01)
  .out(o2)
A().wipe(B(), t, 5, 0.01, 0, 1, 0.5, 0.5, 0.05, 1, 0.1, 0.4).pixelate(184, 240).posterize(16, 1).out(o3)

render()
