// persp + perspMatte — the flat 3-D plane DVE (Ampex ADO-style inverse projection).
//   pic.persp(rx, ry, rz, dist, x, y, s) moves the picture · perspMatte(…same, side) keys it
//   bg.layer(pic.persp(...P).mask(perspMatte(...P)))     side 0 front · 1 back · 2 both
//   o0 a tumble about y · o1 a flip that shows a second source on the back
//   o2 a fly-in: spinning while scaling up from nothing · o3 the Toaster look: pixelate(184, 240)
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const bg = () => solid(0.08, 0.08, 0.12)
// all seven arguments, so a side argument appended after them lands in the right slot
const P = (rx = 0, ry = 0, rz = 0, dist = 2, x = 0, y = 0, s = 1) => [rx, ry, rz, dist, x, y, s]
const tumble = P(() => 0.3 * Math.sin(time * 0.7), () => time * 0.8, 0, 2)
bg().layer(A().persp(...tumble).mask(perspMatte(...tumble))).out(o0)

const flip = P(0, () => time * 0.8, 0, 2)
bg().layer(A().persp(...flip).mask(perspMatte(...flip, 0)))
  .layer(B().scale(1, -1, 1).persp(...flip).mask(perspMatte(...flip, 1))).out(o1)   // scale(1, −1) un-mirrors the back

const fly = P(0.3, 0.4, () => time * 2, 2, 0, 0, () => (time / 4) % 1.2)
bg().layer(B().persp(...fly).mask(perspMatte(...fly, 2))).out(o2)

bg().layer(A().persp(...tumble).mask(perspMatte(...tumble))).pixelate(184, 240).out(o3)

render()
