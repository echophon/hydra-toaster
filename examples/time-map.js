// timeHistory + .timeMap — digital slit-scan: any chain's RED channel picks how far back to look.
//   timeHistory.record(o0, { frames: 64, scale: 0.5 })   (defaults)
//   <chain>.timeMap(depth)      0 = now · 1 = `depth` frames ago, interpolated between frames
//   o0 source · o1 noise map (liquid time) · o2 radial (centre = now) · o3 travelling wave
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Source with motion everywhere. Swap for: s0.initCam(); src(s0).out(o0)
shape(3, 0.4, 0.01).rotate(() => time * 1.2).repeat(2, 2)
  .add(osc(30, 0.15, 1).mask(shape(50, 0.25).scrollY(() => 0.3 * Math.sin(time * 0.9))))
  .out(o0)

timeHistory.record(o0)

// The map is a normal Hydra chain, so it can move too
noise(3, 0.1).timeMap(60).out(o1)

shape(100, 0, 1.5).invert().timeMap(60).out(o2)

// osc with offset 0 is grey (r = g = b): a sine wave of delay that sweeps across the frame
osc(1.5, 0.1, 0).rotate(0.6).timeMap(60).out(o3)

render()
