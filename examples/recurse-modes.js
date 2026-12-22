// recurse modes — one parameter each, switching every 4 s in step with the motion.
//   o0 k 0.5 ↔ 0.95 (adapt 0): short vs long persistence everywhere
//   o1 adapt 0 ↔ 8 (k 0.95): smeared everywhere vs sharp where it moves
//   o2 mode 0 ↔ 1 (k 0.95, adapt 8): sharp moving square vs trails only behind it
//   o3 k 0.98 on a picture flipping colour every 4 s: the 1/255 floor lets it settle fully
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// The shape moves for 2 s, then stands still for 2 s: a step every 4 s, smoothed over half of it
const x = [0, 0.29, 0.15, -0.21, -0.27, 0.06, 0.3, 0.1].fast(0.5).smooth(0.5).offset(0.25)
const y = [0, 0.17, -0.17, 0.01, 0.17, -0.18, 0.01, 0.17].fast(0.5).smooth(0.5).offset(0.25)
const scene = () => osc(8, 0.02, 0.8).color(0.5, 0.5, 0.6)
  .layer(solid(1, 0.6, 0.3).mask(shape(4, 0.18, 0.01).scroll(x, y)))

scene().recurse(src(o0), [0.5, 0.95].fast(0.5), 0).out(o0)
scene().recurse(src(o1), 0.95, [0, 8].fast(0.5)).out(o1)
scene().recurse(src(o2), 0.95, 8, [0, 1].fast(0.5)).out(o2)
solid([0.9, 0.1].fast(0.5), 0.4, [0.1, 0.9].fast(0.5)).recurse(src(o3), 0.98, 0).out(o3)

render()
