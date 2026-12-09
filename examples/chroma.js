// chroma — ChromaF/X tables built from Hydra built-ins, read with .lumaLut.
//   hydraToaster.chroma(name, { authentic })   → a table chain: x = level, y = row
//   o3 the table, one preset every 6 s: Fire · Nuke · Gold · Hue Bands · Fade to Neg · Snow Mids
//   o0 a picture through it, B&W button, the row cycling down (Cycle Down)
//   o1 the same, Color button: the table's luma slope scales the picture's own colour
//   o2 Filter mode: each screen row reads its own table row, the table sliding with the row
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const { chroma } = hydraToaster
const NAMES = ['Fire', 'Nuke', 'Gold', 'Hue Bands', 'Fade to Neg', 'Snow Mids']
// rebuilt only when the name changes (a fresh chain each time: Hydra chains are mutable)
let shown = -1
const showTable = () => { const i = Math.floor(time / 6) % NAMES.length; if (i !== shown) { shown = i; chroma(NAMES[i]).out(o3) } }
showTable()
update = showTable
const pic = () => osc(4, 0.05, 0).kaleid(5).modulate(noise(2, 0.1), 0.2).mult(shape(100, 0.6, 0.4))
const colour = () => shape(100, 0.3, 0.01).color(1, 0.4, 0.2).add(shape(4, 0.5, 0.01).rotate(() => time * 0.05).color(0.2, 0.5, 1), 0.7).add(gradient(0).g().color(0.3, 0.3, 0.3))

pic().lumaLut(o3, () => (time * 0.1) % 1).out(o0)
colour().lumaLut(o3, () => (time * 0.1) % 1, 0, 0, 0).out(o1)
pic().lumaLut(o3, () => (time * 0.1) % 1, 1).out(o2)

render()
