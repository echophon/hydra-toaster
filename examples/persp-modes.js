// persp modes — each axis alone (a labelled grid image, so the turn is readable).
//   o0 rx: tilt toward / away (about the horizontal axis) · o1 ry: turn left / right
//   o2 rz: spin in the screen plane, with x, y offsets circling · o3 dist sweeping 0.6 → 4 at ry 0.9:
//      strong perspective → nearly flat
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const img = () => gradient(0).add(shape(4, 0.8, 0.01).invert().color(1, 1, 1, 0)).add(shape(3, 0.25, 0.01).color(0, 0, 1, 0))
const bg = () => solid(0.08, 0.08, 0.12)
const show = (rx, ry, rz, dist, x = 0, y = 0, s = 1) => { const P = [rx, ry, rz, dist, x, y, s]; return bg().layer(img().persp(...P).mask(perspMatte(...P, 2))) }

show(() => 1.2 * Math.sin(time * 0.6), 0, 0, 2).out(o0)
show(0, () => 1.2 * Math.sin(time * 0.6), 0, 2).out(o1)
show(0, 0, () => time * 0.5, 2, () => 0.15 * Math.cos(time), () => 0.15 * Math.sin(time), 0.7).out(o2)
show(0, 0.9, 0, () => 0.6 + 3.4 * (1 - Math.abs(1 - 2 * ((time / 6) % 1))), 0, 0, 0.8).out(o3)

render()
