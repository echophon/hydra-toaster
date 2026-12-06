// mirror — the Fairlight CVI's mirror with a movable axis.
//   <chain>.mirror(x, y, h, v)   h 1 keeps left of x · −1 keeps right · v 1 keeps top of y · −1 bottom
//   o0 horizontal mirror, the axis drifting · o1 quad mirror (h and v) about a circling point
//   o2 a moving shape scene mirrored left/right: the CVI's "double" look
//   o3 the CVI overlap mirror: the scene, with its mirrored copy keyed over it by luma
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.1.0/hydra-toaster.js')

const scene = () => osc(12, 0.05, 1.3).modulate(noise(2, 0.1), 0.3)
const figure = () => shape(3, 0.25, 0.01).rotate(() => time * 0.4).scrollX(() => 0.2 * Math.sin(time * 0.5))
  .add(shape(100, 0.08, 0.01).scrollY(() => 0.2 * Math.cos(time * 0.7)).color(1, 0.5, 0.2))

scene().mirror(() => 0.5 + 0.25 * Math.sin(time * 0.4)).out(o0)

scene().mirror(() => 0.5 + 0.2 * Math.cos(time * 0.3), () => 0.5 + 0.2 * Math.sin(time * 0.3), 1, 1).out(o1)

figure().mirror(0.5, 0.5, 1).color(0.6, 1, 0.8).out(o2)

scene().layer(scene().mirror(() => 0.3 + 0.2 * Math.sin(time * 0.5), 0.5, -1).luma(0.5, 0.1)).out(o3)

render()
