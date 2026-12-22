// chromaKey — a polar chroma keyer: a soft square window in the IQ (chroma) plane. Colours inside it
// get alpha 0, so bg.layer(fg.chromaKey()) replaces them. Defaults target pure green.
//   <chain>.chromaKey(i0, q0, size, fringe)   window centre (i0, q0), half-width, soft edge
//   hydraToaster.iqOf(r, g, b) gives (i0, q0) for a real screen colour (I and Q scale with brightness)
//   o1 a "green screen" shot (uneven green + subject) · o0 the same, keyed over a new background
//   o2 the default (pure-green) key on the same shot: the real screen is too dark to key fully
//   o3 chromaKey as a shape generator: a colour field rotated by iq() moves through a fixed key
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// The shot: an unevenly lit green screen, and a magenta/orange subject masked into it
solid(0.1, 0.75, 0.15).add(noise(3, 0.1).color(0.06, 0.15, 0.06, 0)) // alpha 0: add() sums alpha too
  .layer(osc(25, 0.1, 1.2).color(1, 0.4, 0.8).mask(shape(5, 0.35, 0.01).rotate(() => time * 0.2)))
  .out(o1)

// Aim the key at the screen's own colour; size .12 covers the lighting variation
const green = hydraToaster.iqOf(0.1, 0.75, 0.15)
osc(8, 0.05, 0).color(0.25, 0.35, 0.9).layer(src(o1).chromaKey(...green, 0.12, 0.06)).out(o0)

// The default key targets pure green (0, 1, 0); this darker screen sits on its soft edge
osc(8, 0.05, 0).color(0.25, 0.35, 0.9).layer(src(o1).chromaKey()).out(o2)

// Shape generator: iq() turns the hues of a ramp field, so the keyed colour sweeps across it
osc(40, 0.05, 0).color(1, 0.6, 0.2)
  .layer(gradient(0).iq(() => time * 0.1).chromaKey(-0.15, -0.25, 0.08, 0.05))
  .out(o3)

render()
