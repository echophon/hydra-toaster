// tbar × Hydra — the T-bar is just a number, so it drives any argument, not only transitions.
//   o0 a .persp tumble: one half-turn per Auto, at the Toaster 'trj' speed
//   o1 ChromaF/X Transition mode: tbar('fire') walks .lumaLut down its table
//   o2 a spiral cellOrder at 'shatter' speed, 16-level soft edge
//   o3 the Fade to Neg table that o1 walks down (normal at the top, negative at the bottom)
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const { tbar } = hydraToaster
const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const bg = () => solid(0.08, 0.08, 0.12)

const tumble = tbar('trj', { hold: 2 })
const P = [0, () => tumble() * Math.PI, 0, 2, 0, 0, 1]   // all seven, so side lands in its slot
bg().layer(A().persp(...P).mask(perspMatte(...P, 0))).layer(B().scale(1, -1, 1).persp(...P).mask(perspMatte(...P, 1))).out(o0)

gradient().r().mult(gradient().g().invert()).add(gradient().r().invert().mult(gradient().g())).out(o3)
osc(4, 0.05, 0).kaleid(5).modulate(noise(2, 0.1), 0.2).lumaLut(o3, tbar('fire', { hold: 2 })).out(o1)

A().layer(B().matte(cellOrder(8, 6, 4), tbar('shatter', { hold: 1.5 }), 0.1, 0, 16)).out(o2)

render()
