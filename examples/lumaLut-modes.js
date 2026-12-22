// lumaLut modes — o0 poster cycling 0 → 3 → 5 → 8 bands every 2 s (posterize luma before the lookup)
//   o1 bw toggling every 2 s (1 B&W: the table replaces the colour · 0 Color: the composite lookup)
//   o2 filter toggling every 2 s, the row scrolling · o3 the table
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(6.28, 0, 2.1).modulateScrollX(gradient().g(), 1).out(o3)
const pic = () => osc(4, 0.05, 0).kaleid(5).modulate(noise(2, 0.1), 0.2).mult(shape(100, 0.6, 0.4))

pic().lumaLut(o3, 0.3, 0, [0, 3, 5, 8]).out(o0)
pic().color(0.9, 0.6, 0.4).lumaLut(o3, 0.3, 0, 0, [0, 1]).out(o1)
pic().lumaLut(o3, () => (time * 0.15) % 1, [0, 1]).out(o2)

render()
