// chroma × Hydra — a table is an ordinary chain, so it can be warped, mixed and sequenced.
//   o3 the table: Fire melting into Gold and back, warped by noise so the bands lick upwards
//   o0 a picture through it, one walk down the table per Auto press: the ChromaF/X Transition
//   o1 the plain picture, set on fire by a wipe to o0
//   o2 a colour picture, posterized into 2, 4, 8, then 16 soft-edged bands
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { chroma, tbar } = hydraToaster

chroma('Fire')
  .blend(chroma('Gold'), [0, 1].fast(0.2).smooth())
  .modulateScrollY(noise(3, 0.2), 0.1)
  .out(o3)

osc(4, 0.05).kaleid(5).modulate(noise(2, 0.1), 0.2)
  .lumaLut(o3, tbar('fire', { hold: 2 }))
  .out(o0)

osc(4, 0.05).kaleid(5).modulate(noise(2, 0.1), 0.2)
  .wipe(src(o0), tbar(4, { hold: 2 }), 0, 0.08, 0.4)
  .out(o1)

osc(6, 0.05, 1.2).rotate(0.5).modulate(noise(2, 0.1), 0.2)
  .lumaLut(o3, 0.3, 0, [2, 4, 8, 16].fast(0.5), 0, 1)
  .out(o2)

render()
