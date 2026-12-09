// recurse modes — one parameter each, switching every 4 s in step with the motion.
//   o0 k 0.5 ↔ 0.95 (adapt 0): short vs long persistence everywhere
//   o1 adapt 0 ↔ 8 (k 0.95): smeared everywhere vs sharp where it moves
//   o2 mode 0 ↔ 1 (k 0.95, adapt 8): sharp moving square vs trails only behind it
//   o3 k 0.98 on a picture flipping colour every 4 s: the 1/255 floor lets it settle fully
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

// a shape that moves for 2 s, then stands still for 2 s
const stopGo = (amp, f) => () => { const u = time / 4, n = Math.floor(u); return amp * Math.sin((n + Math.min(1, (u - n) * 2)) * f) }
const scene = () => osc(8, 0.02, 0.8).color(0.5, 0.5, 0.6).layer(solid(1, 0.6, 0.3).mask(shape(4, 0.18, 0.01).scrollX(stopGo(0.3, 1.3)).scrollY(stopGo(0.2, 2.1))))
const grain = () => noise(300, 0).scrollX(() => Math.random()).scrollY(() => Math.random()).color(0.15, 0.15, 0.15)   // new grain every frame
const sw = (a, b) => () => (Math.floor(time / 4) % 2 ? b : a)

scene().recurse(src(o0), sw(0.5, 0.95), 0).out(o0)
scene().recurse(src(o1), 0.95, sw(0, 8)).out(o1)
scene().recurse(src(o2), 0.95, 8, sw(0, 1)).out(o2)
solid(sw(0.9, 0.1), 0.4, sw(0.1, 0.9)).recurse(src(o3), 0.98, 0).out(o3)

render()
