// recurse × Hydra — the stored picture is an ordinary chain, so it can be moved before it is kept.
//   o0 a tumbling DVE with mode 1: trails only where the picture moves
//   o1 grain cleaned before posterize: steady bands instead of crawling ones
//   o2 the stored picture zoomed 1% each frame: a motion-only zoom trail (mode 1)
//   o3 kaleid over a recursed source: the persistence is folded too
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// The shape moves for 2 s, then stands still for 2 s: a step every 4 s, smoothed over half of it
const x = [0, 0.29, 0.15, -0.21, -0.27, 0.06, 0.3, 0.1].fast(0.5).smooth(0.5).offset(0.25)
const y = [0, 0.17, -0.17, 0.01, 0.17, -0.18, 0.01, 0.17].fast(0.5).smooth(0.5).offset(0.25)
const scene = () => osc(8, 0.02, 0.8).color(0.5, 0.5, 0.6)
  .layer(solid(1, 0.6, 0.3).mask(shape(4, 0.18, 0.01).scroll(x, y)))
const grain = () => noise(300, 0).scroll(() => Math.random(), () => Math.random()).color(0.15, 0.15, 0.15)   // new grain every frame
const P = [0.3, () => time * 0.5, 0, 2, 0, 0, 0.8]
solid(0.08, 0.08, 0.12).layer(osc(20, 0.1, 1.2).persp(...P).mask(perspMatte(...P, 2))).recurse(src(o0), 0.92, 6, 1).out(o0)
scene().add(grain(), 1).add(solid(-0.07, -0.07, -0.07)).recurse(src(o1), 0.9, 1.5).posterize(4, 1).out(o1)
scene().recurse(src(o2).scale(1.01), 0.95, 6, 1).out(o2)
scene().recurse(src(o3), 0.9, 2).kaleid(4).out(o3)

render()
