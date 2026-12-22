// Digital slit-scan: record o0's history, then sample it through live-coded time maps.
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Source — swap for: s0.initCam(); src(s0).out(o0)
shape(4, 0.5, 0.002).scale(1, 0.06, 1).rotate(() => time * 1.5)
  .add(osc(25, 0.1, 1.2).mask(shape(30, 0.18).scrollX(() => Math.sin(time * 1.3) * 0.3)))
  .out(o0)

timeHistory.record(o0)   // defaults: 64 frames, half-res tiles

gradient().g().timeMap(60).out(o1)                                // row delay
src(o0).luma().invert().timeMap(60).out(o2)                       // bright = now (Robot Mirror)
// strip-photo accumulator (no history needed)
src(o0).scrollX(-0.5).strip(o3, 1).out(o3)

render()
