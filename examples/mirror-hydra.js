// mirror × Hydra — coordinate order, and the mirror inside built-in chains.
//   o0 .mirror() then .scale(): mirrored in the source's space (the axis zooms with the image)
//   o1 .scale() then .mirror(): mirrored on screen (the axis stays put)
//   o2 the CVI look: mirror + kaleid + pixelate + posterize
//   o3 feedback: src(o3) mirrored, zoomed and faded, with a shape added: symmetric growth
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.1.0/hydra-toaster.js')

const scene = () => osc(12, 0.05, 1.3).modulate(noise(2, 0.1), 0.3).add(shape(3, 0.2, 0.01).scrollX(0.15), 0.6)
const z = () => 1 + 0.5 * Math.sin(time * 0.4)

scene().mirror(0.4).scale(z).out(o0)

scene().scale(z).mirror(0.4).out(o1)

osc(8, 0.05, 1.5).modulateRotate(noise(2, 0.1), 0.6).mirror(0.5, 0.5, 1, 1).kaleid(4).pixelate(64, 36).posterize(5, 1).out(o2)

src(o3).mirror(0.5, 0.5, 1, 0).scale(1.015).rotate(0.01).color(0.95, 0.95, 0.95).brightness(-0.004)
  .add(shape(4, 0.04, 0.01).scrollX(() => 0.25 * Math.sin(time)).color(1, 0.6, 0.3)).out(o3)

render()
