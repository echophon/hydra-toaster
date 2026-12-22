// scrolls × Hydra — the path functions plug into any float argument of a built-in.
// Call m.x() / m.y() inside your own arrow function to scale or offset them.
//   o0 'O' drives rotate() and scale() of a shape (the path's x as angle, y as zoom)
//   o1 'PP' drives osc() frequency and the colour of a modulate()d osc
//   o2 'C' drives Hydra's own scroll() of a kaleid pattern: eased square moves
//   o3 'RH' sets kaleid() sides in jumps; 'R' sets a feedback modulate() amount
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const { scrolls } = hydraToaster

const o = scrolls('O', 0.1, 1)
shape(4, 0.3, 0.01).repeat(3, 2).rotate(() => 2 * o.x()).scale(() => 1 + 0.4 * o.y())
  .color(1, 0.7, 0.3).out(o0)

const pp = scrolls('PP', 0.1, 1)
osc(() => 2.5 + 0.5 * pp.x(), 0.05, 0.8).modulate(noise(2, 0.1), 0.2)
  .color(1, () => 0.6 + 0.4 * pp.y(), 0.8).out(o1)

const c = scrolls('C', 0.1, 0.25)
osc(12, 0, 1.5).kaleid(4).scroll(c.x, c.y).out(o2)

const rh = scrolls('RH', 0.8, 1), r = scrolls('R', 0.3, 1)
noise(3, 0.1).kaleid(() => 2 + Math.round(3 * rh.x()))
  .modulate(src(o3), () => 0.05 + 0.04 * r.x()).out(o3)

render()
