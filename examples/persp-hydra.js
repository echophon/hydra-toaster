// persp × Hydra — o0 a modulated, colour-cycling texture tumbling (persp is just a coord function)
//   o1 a drop shadow: the same matte, offset, darkens the background (mult by 1 − 0.6·matte)
//   o2 a DVE of a transition: a circle wipe in progress, tumbling as one picture
//   o3 feedback: the last frame shrunk and turned inside itself every frame (a DVE tunnel)
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.3.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const bg = () => osc(30, 0.02, 0.5).color(0.3, 0.3, 0.4)
const T = (dx = 0, dy = 0) => [() => 0.4 * Math.sin(time * 0.5), () => 0.6 * Math.sin(time * 0.37), () => 0.2 * time, 2.2, dx, dy, 0.7]

bg().layer(noise(3, 0.2).modulate(osc(8, 0.1), 0.3).colorama(() => 0.03 * time % 1).persp(...T()).mask(perspMatte(...T()))).out(o0)
bg().mult(perspMatte(...T(0.04, 0.05), 2).color(0.6, 0.6, 0.6).invert()).layer(B().persp(...T()).mask(perspMatte(...T(), 2))).out(o1)
bg().layer(A().wipe(B(), () => 0.5 + 0.45 * Math.sin(time), 3, 0.02, 0, 1, 0.5, 0.5, 0.03).persp(...T()).mask(perspMatte(...T(), 2))).out(o2)
const D = [0, 0, 0.08, 2, 0, 0, 0.88]
shape(4, 0.9, 0.01).invert().mult(osc(10, 0.1, () => time % 6)).layer(src(o3).persp(...D).mask(perspMatte(...D))).out(o3)

render()
