// slats — segmented DVE moves: the picture tex moves off inside n slats, revealing the chain bg.
//   slats(tex, bg, t, n, dir, mode)   dir 0 horizontal · 1 vertical
//   mode 0 squeeze to the slat start · 1 push off · 2 split from the centre · 3 squeeze to the centre
//   o0 a full-screen squeeze (n 1: Toaster/Videonics squeeze) · o1 vertical blinds (n 8, mode 3)
//   o2 barn doors: split from the centre (n 1, mode 2) · o3 the source picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.3.0/hydra-toaster.js')

// the moving picture lives in o3 (shown bottom-right): sampler inputs read an output
osc(20, 0.1, 1.2).add(shape(3, 0.3, 0.01).rotate(() => time * 0.3).color(1, 1, 1, 0), 0.6).out(o3)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = (rate = 8, ph = 0) => () => Math.min(1, Math.max(0, 1.2 * tri(time / rate + ph) - 0.1))

slats(o3, B(), t(), 1, 0, 0).out(o0)
slats(o3, B(), t(), 8, 1, 3).out(o1)
slats(o3, B(), t(), 1, 0, 2).out(o2)

render()
