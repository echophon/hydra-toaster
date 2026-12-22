// YIQ × Hydra — built-ins between toYIQ and fromYIQ act on luma and chroma separately.
//   o0 toYIQ().contrast(): contrast is centred on ½, so it scales luma about mid-grey AND
//      saturation (I, Q about 0) in one call
//   o1 chroma delay: luma from the image, chroma from a copy shifted right (mult by solid
//      picks channels, add merges them): the colour bleeds sideways like worn tape
//   o2 .iq() after a built-in colour chain, then modulateRotate(): hue cycles at constant luma
//   o3 toYIQ().posterize(): luma and chroma quantised separately, then back to RGB
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const scene = () => shape(4, 0.5, 0.1).repeat(3, 2).color(1, 0.5, 0.2).add(osc(6, 0.05, 2).mult(shape(100, 0.7, 0.4)))

scene().toYIQ().contrast(() => 1 + 0.8 * Math.sin(time * 0.5)).fromYIQ().out(o0)

scene().toYIQ().mult(solid(1, 0, 0))
  .add(scene().scrollX(() => -0.03 - 0.02 * Math.sin(time)).toYIQ().mult(solid(0, 1, 1)))
  .fromYIQ().out(o1)

scene().iq(() => time * 0.2).modulateRotate(osc(3, 0.05), 0.3).out(o2)

osc(8, 0.05, 1.5).modulate(noise(2, 0.1), 0.2).toYIQ().posterize(5, 1).fromYIQ().out(o3)

render()
