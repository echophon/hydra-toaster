// mosaic × Hydra — o0 mosaic + posterize + colorama (a ChromaF/X-style block look)
//   o1 a block luma wipe: the mosaic as a .matte pattern (tiles arrive by their average brightness)
//   o2 blocky trails: the mosaic of this output's own last frame, with a shape added
//   o3 the source
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

// fine-detailed source in o3 (shown bottom-right)
voronoi(30, 0.5, 0.2).add(osc(60, 0.05, 1.3).rotate(0.4), 0.5).modulate(noise(2, 0.1), 0.1).out(o3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))
// t: 0 → 1 → 0 over 8 s, held briefly at each end
const t = (rate = 8, ph = 0) => () => Math.min(1, Math.max(0, 1.2 * tri(time / rate + ph) - 0.1))

mosaic(o3, 40, 22, 4).posterize(5, 1).colorama(() => 0.05 * time % 1).out(o0)
osc(20, 0.1, 1.2).layer(voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3).matte(mosaic(o3, 16, 9, 4), t(), 0.02)).out(o1)
mosaic(o2, 48, 27, 2).color(0.97, 0.95, 0.99).brightness(-0.004)
  .add(shape(100, 0.06, 0.02).color(1, 0.6, 0.2).scrollX(() => 0.3 * Math.sin(time * 1.1)).scrollY(() => 0.3 * Math.cos(time * 0.7))).out(o2)

render()
