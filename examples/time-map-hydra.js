// timeMap × Hydra — any chain can be the map, and the picture it returns is an ordinary colour.
// .timeMap reads the history at the screen position, so coordinate functions before it shape the MAP;
// to move the time-mapped PICTURE, .out() it and src() it.
//   o0 the recorded source: a 3:2 Lissajous beam on amber phosphor, wandering, over slow colour bands
//   o1 map = osc stripes turned by .spin(): the delay bands rotate, the picture does not; the figure is
//      repeated along each stripe at a different age
//   o2 map = whitneyData's index channel (g, i/N), masked by its light: each Whitney point shows the source as it
//      was i/N·60 frames ago, so the inner points carry the present and the outer ones the past
//   o3 src(o1).spin(−time·0.08): o1's picture turned back by the angle its map was turned forward, so here the delay
//      stripes hold still and the time-mapped picture turns instead (a spin before .timeMap only ever turns the map);
//      src() wraps, so copies of the frame show in the corners
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

const free = [0, 1, 0, 0, 0, 0, 0]          // damp, turns, fx2, fy2, px2, py2, py: one undamped period, one pendulum per axis
const plain = [0, 0, 0, 0, 0, 0, 0, 0]      // shape, modf, am, fm, circ, drive, expo, wheel: pure sines

osc(4, 0.02, 1.2).color(0.25, 0.25, 0.25)
  .add(oscillon(3, 2, () => time * 0.5, 0, 0.45, ...free, ...plain, 200, 2, 1, 1,
    () => 0.5 + 0.3 * Math.sin(time * 0.31), () => 0.5 + 0.2 * Math.sin(time * 0.47)).phosphor(1.5, 1, 0.6, 0.2))
  .out(o0)
timeHistory.record(o0)

osc(3, 0, 0).spin(() => time * 0.08).timeMap(60).out(o1)

const D = () => whitneyData(480, tonic(1 / 900, 6, 0.75, 0.23), 0.45, 1, 0.005, 0.5, 2)
D().g().timeMap(60).mult(D().r()).out(o2)

src(o1).spin(() => -time * 0.08).out(o3)

render()
