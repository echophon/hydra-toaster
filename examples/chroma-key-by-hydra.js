// chromaKeyBy × Hydra.
//   o0 repeat() after the key tiles the picture and the CV together: the chroma window (cv = gradient)
//      orbits in every tile as the colour's hue turns
//   o1 a built-in osc as the CV: grey stripes put the key centre on the I = Q diagonal, so a flat pink
//      (I = Q = 0.2) is cut out in thin bands wherever the stripes pass 0.7
//   o2 the key revealing a feedback loop: outside the rotating square the green screen is keyed, inside it
//      the subject, and the holes show a zooming, fading copy of the last frame (echoes of the subject)
//   o3 the key's alpha as a mask (.a()): a fine osc, black wherever the colour was keyed
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const { iqOf } = hydraToaster
const keyCol = ([i, q]) => solid(i + 0.5, q + 0.5)
const green = () => keyCol(iqOf(0.1, 0.75, 0.15)), magenta = () => keyCol(iqOf(0.9, 0.25, 0.75))
const shot = () => solid(0.1, 0.75, 0.15).add(noise(3, 0.1).color(0.05, 0.1, 0.05, 0))
  .layer(solid(0.9, 0.25, 0.75).mask(shape(5, 0.3, 0.01).scroll(() => 0.2 * Math.sin(time * 0.2), 0)))

osc(10, 0.03, 0).color(0.3, 0.5, 1)
  .layer(solid(0.8, 0.5, 0.2).iq(() => time * 0.05).chromaKeyBy(gradient(), 1, 0.1, 0.03)).repeat(3, 2).out(o0)

osc(10, 0.02, 0).color(0.2, 0.3, 0.6).layer(solid(0.82, 0.32, 0.62).chromaKeyBy(osc(20, 0.01), 1, 0.04, 0.02)).out(o1)

src(o2).scale(1.02).color(0.95, 0.95, 0.95)
  .layer(shot().chromaKeyBy(green().layer(magenta().mask(shape(4, 0.35, 0.01).rotate(() => time * 0.08))), 1, 0.15, 0.06))
  .out(o2)

osc(60, 0.02, 1)
  .mask(osc(4, 0.03, 2).modulate(noise(2, 0.05), 0.3).chromaKeyBy(gradient(), 1, 0.15, 0.05).a())
  .out(o3)

render()
