// lumaLut × Hydra — tables are live outputs.
//   o0 a picture through a live voronoi + colorama table (o3) · o1 a "Fade to Neg" table,
//   T(x, y) = x(1 − y) + (1 − x)y: positive at the top, flat grey mid-way, negative at the bottom
//   o2 the picture through o1 with the row bouncing: it fades to a negative and back
//   o3 the live table
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.2.0/hydra-toaster.js')

voronoi(4, 0.3, 0.5).colorama(() => 0.05 * time % 1).out(o3)
gradient(0).r().mult(gradient(0).g().invert()).add(gradient(0).r().invert().mult(gradient(0).g())).out(o1)
const pic = () => osc(4, 0.05, 0).kaleid(5).modulate(noise(2, 0.1), 0.2).mult(shape(100, 0.6, 0.4))

pic().lumaLut(o3, () => 0.5 + 0.4 * Math.sin(time * 0.2)).modulate(osc(4, 0.05), 0.02).out(o0)
pic().lumaLut(o1, () => 1 - Math.abs(1 - 2 * ((time / 6) % 1))).out(o2)

render()
