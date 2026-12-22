// pathStreak modes — one argument at a time, streaking the same figure (o0); the sharp figure is added on top.
//   o0 the figure: a rectangle outline and a grid of dots
//   o1 zoom −0.6 ↔ 0.6: trails pointing outward (zoom < 0) ↔ inward to the centre (zoom > 0), none at 0
//   o2 rotate −0.12 ↔ 0.12 turns: arcs about the centre, longer at the rim, flipping direction through 0
//   o3 pan, a 0.2-long move whose direction turns slowly, with strobe 6: six discrete exposures along the camera
//      path (Marey's moving plate), the oldest faintest
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(4, 0.6, 0.004).sub(shape(4, 0.56, 0.004)).color(0.4, 0.8, 1)
  .add(shape(100, 0.18, 0.01).repeat(4, 3).color(1, 0.7, 0.3))
  .out(o0)

pathStreak(o0, 64, () => 0.6 * Math.sin(time * 0.15), 0, 0, 0, 0.85).color(0.5, 0.9, 1.5).add(src(o0)).out(o1)

pathStreak(o0, 64, 0, () => 0.12 * Math.sin(time * 0.15), 0, 0, 0.85).color(1.5, 0.8, 0.4).add(src(o0)).out(o2)

const a = () => time * 0.1
pathStreak(o0, 64, 0, 0, () => 0.2 * Math.cos(a()), () => 0.2 * Math.sin(a()), 0.7, 6)
  .color(0.8, 1.2, 0.5).add(src(o0)).out(o3)

render()
