// matte modes — each parameter on its own (bar and iris patterns; A = osc, B = voronoi).
//   o0 soft sweeping 0.001 → 0.4 at t = 0.5: a hard edge widening into a dissolve-like band
//   o1 t sweeping 0 → 1 → 0, hard edge: the bar travels, and the ends are exactly A and B
//   o2 invert toggling every 2 s: the iris closes from the edges instead of opening
//   o3 steps stepping 0 (smooth) → 2 → 4 → 8 → 16 (the Toaster's soft-wipe levels), soft 0.5
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))

A().layer(B().matte(gradient().r(), 0.5, () => 0.001 + 0.4 * tri(time / 6))).out(o0)

A().layer(B().matte(gradient().r(), () => tri(time / 6), 0.001)).out(o1)

A().layer(B().matte(shape(100, 0, 1.5), () => 0.5 + 0.3 * Math.sin(time), 0.03, () => Math.floor(time / 2) % 2)).out(o2)

const STEPS = [0, 2, 4, 8, 16]
A().layer(B().matte(gradient().r(), 0.5, 0.5, 0, () => STEPS[Math.floor(time / 2) % 5])).out(o3)

render()
