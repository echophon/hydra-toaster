// chrono × Hydra — the strobe map is any chain (its red channel scales `every` per pixel), and the plate it
// returns is an ordinary colour. Like .timeMap it reads at the screen position: coordinate functions before
// .chrono shape the map, and to move the plate you .out() it and src() it.
//   o0 the recorded subject: a small 3:2 Lissajous beam (oscillon → .phosphor) gliding along a figure eight
//   o1 strobe map = a radial shape bent by .modulate(noise): one exposure near the centre, copies spreading
//      toward the rim; lighten mode, tinted afterwards with .color()
//   o2 moving plate (each exposure shifted 0.03 up), plate mode, through .tube(0.6): gamma lifts the faint old copies
//   o3 lighten plate .diff(src(o0)): the live frame cancels the newest exposure, so only the past ones remain (a motion trace)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const free = [0, 1, 0, 0, 0, 0, 0]          // damp, turns, fx2, fy2, px2, py2, py: one undamped period, one pendulum per axis
const plain = [0, 0, 0, 0, 0, 0, 0, 0]      // shape, modf, am, fm, circ, drive, expo, wheel: pure sines

oscillon(3, 2, () => time * 0.4, 0, 0.3, ...free, ...plain, 160, 2, 1, 1.2,
  () => 0.5 + 0.32 * Math.sin(time * 0.5), () => 0.5 + 0.25 * Math.sin(time * 1.0)).phosphor(1.5, 0.4, 0.8, 1)
  .out(o0)
timeHistory.record(o0)

shape(100, 0, 1.5).modulate(noise(1.5, 0.05), 0.15).chrono(12, 5, 0.92, 0, 0, 2).color(1, 0.75, 0.5).out(o1)

solid(1).chrono(10, 4, 0.85, 0, 0.03).tube(0.6, 0.9).out(o2)

solid(1).chrono(10, 5, 0.9, 0, 0, 2).diff(src(o0)).out(o3)

render()
