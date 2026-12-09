// chroma × Hydra — a preset is an ordinary chain, so it can be warped, mixed and driven.
//   o3 the Fire table, warped by noise: the bands lick upwards
//   o0 a picture through it with tbar('fire'): the ChromaF/X Transition, one table walk per Auto
//   o1 a wipe that reveals the coloured picture ("set your videos on fire")
//   o2 a colour picture through it in Color mode, posterized into 6 bands with the Blurred edge
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const { chroma, tbar } = hydraToaster
chroma('Fire').modulateScrollY(noise(3, 0.2), 0.1).out(o3)
const pic = () => osc(4, 0.05, 0).kaleid(5).modulate(noise(2, 0.1), 0.2).mult(shape(100, 0.6, 0.4))

pic().lumaLut(o3, tbar('fire', { hold: 2 })).out(o0)
pic().wipe(pic().lumaLut(o3, 0.4), tbar(4, { hold: 2 }), 0, 0.08, 0.4).out(o1)
const colour = () => shape(100, 0.3, 0.01).color(1, 0.4, 0.2).add(shape(4, 0.5, 0.01).rotate(() => time * 0.05).color(0.2, 0.5, 1), 0.7).add(gradient(0).g().color(0.3, 0.3, 0.3))
colour().lumaLut(o3, 0.3, 0, 6, 0, 1).out(o2)

render()
