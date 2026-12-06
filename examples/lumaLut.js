// lumaLut — ChromaF/X: recolour by luma through a table that is any Hydra output.
//   pic.lumaLut(table, row, filter, poster, bw)   table x = luma dark → bright, y = row top → bottom
//   o0 the row cycling down the table (Cycle) · o1 Filter mode: each screen row reads its own table row
//   o2 bw 0: the table's deviation from grey added to the original colour (Color mode)
//   o3 the table: hue bands, shifted further along each row
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.2.0/hydra-toaster.js')

osc(6.28, 0, 2.1).posterize(6, 1).modulateScrollX(gradient().g(), 1).out(o3)
const pic = () => osc(4, 0.05, 0).kaleid(5).modulate(noise(2, 0.1), 0.2).mult(shape(100, 0.6, 0.4))

pic().lumaLut(o3, () => (time * 0.1) % 1).out(o0)
pic().lumaLut(o3, () => (time * 0.1) % 1, 1).out(o1)
pic().color(0.9, 0.6, 0.4).lumaLut(o3, () => (time * 0.1) % 1, 0, 0, 0).out(o2)

render()
