// chroma — recolour a picture by its brightness, through a table (the Toaster's ChromaF/X).
//   chroma(name) makes the table: dark to bright runs left to right, and each row is a variation
//   .lumaLut(table, row, filter, poster, bw) reads it; animate row to cycle the colours
//   o0 the table's colours · o1 bw 0: the table bends the picture's own colours
//   o2 filter 1: each line of the screen reads its own row · o3 the table
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { chroma } = hydraToaster

// try 'Nuke', 'Gold', 'Hue Bands', 'Fade to Neg', 'Snow Mids' … (all the names: chroma.list)
chroma('Fire').out(o3)

osc(4, 0.05).kaleid(5).modulate(noise(2, 0.1), 0.2)
  .lumaLut(o3, () => time * 0.1 % 1)
  .out(o0)

osc(6, 0.05, 1.2).rotate(0.5).modulate(noise(2, 0.1), 0.2)
  .lumaLut(o3, () => time * 0.1 % 1, 0, 0, 0)
  .out(o1)

osc(4, 0.05).kaleid(5).modulate(noise(2, 0.1), 0.2)
  .lumaLut(o3, () => time * 0.1 % 1, 1)
  .out(o2)

render()
