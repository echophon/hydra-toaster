// monitor modes — one argument at a time, all in the same φ = 1 rad loop with a moving stimulus.
//   o0 focus σ sweeping 0 → 0.006: sharp detail ↔ smooth blobs (diffusion sets the minimum feature size)
//   o1 taps 1 (bilinear only, left) vs 16 (right): the jitter of few taps acts as noise
//   o2 bezel 0.002 → 0.05: a wider black edge bounds the loop more · o3 zoom stepping 0.7 / 0.9 / 1.0 / 1.1
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
fps = 30
const dot = () => shape(4, 0.05, 0.01).scroll(() => 0.25 * Math.sin(time * 0.6), 0).color(1, 0.7, 0.3)
const loop = (o, focus, taps, bezel, zoom) => monitor(o, focus, taps, bezel).spin(1, zoom).color(0.93, 0.93, 0.93).add(dot()).vidicon(o, 0, 0).out(o)

loop(o0, () => 0.003 + 0.003 * Math.sin(time * 0.4), 8, 0.004, 0.97)
monitor(o1, 0.002, 1, 0.004).spin(1, 0.97).color(0.93, 0.93, 0.93).mask(shape(4, 2, 0).scrollX(-0.5))
  .add(monitor(o1, 0.002, 16, 0.004).spin(1, 0.97).color(0.93, 0.93, 0.93).mask(shape(4, 2, 0).scrollX(0.5)))
  .add(dot()).vidicon(o1, 0, 0).out(o1)
loop(o2, 0.0015, 8, () => 0.026 + 0.024 * Math.sin(time * 0.4), 0.97)
loop(o3, 0.0015, 8, 0.004, [0.7, 0.9, 1.0, 1.1].fast(2 / 3))

render()
