// chrono — chronophotography (Marey, 1880s): many exposures of a moving subject on one plate.
//   timeHistory.record(o0)  then  <any chain>.chrono(K, every, decay, dx, dy, mode)
//   K exposures (≤ 32) `every` frames apart, weights decay^k, each shifted (dx, dy) (Marey's moving plate).
//   The chain's RED channel scales `every` per pixel, so any Hydra source can be the strobe map.
//   mode 0 plate (now + what was brighter: no fog) · 1 mean (long exposure) · 2 lighten (max)
//   o0 subject · o1 fixed plate · o2 moving plate, colorized · o3 strobe map from osc(), lighten
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Subject on a black ground: a ball on a bouncing path and a spinning bar
// (scrollY > 0 moves up, scrollX > 0 moves left: the ball bounces off a floor at −0.3, the bar spins top left)
shape(32, 0.08, 0.01)
  .scroll(() => 0.35 * Math.sin(time * 1.3), () => 0.4 * Math.abs(Math.sin(time * 2.6)) - 0.3)
  .add(shape(4, 0.4, 0.01).scale(1, 0.06, 1).rotate(() => time * 2).scroll(0.28, 0.2).color(0.4, 0.8, 1))
  .out(o0)
timeHistory.record(o0)

// Fixed plate: 10 exposures, 4 frames apart, older ones fainter
solid(1, 1, 1).chrono(10, 4, 0.85).out(o1)

// Moving plate: each exposure shifted left, so even a subject in place spreads into a sequence.
// The result is an ordinary colour: chain anything after it.
solid(1, 1, 1).chrono(12, 3, 0.9, 0.025, 0).colorize().out(o2)

// Strobe interval varies across the frame and over time: osc's red channel is the map
osc(1.5, 0.05, 0).chrono(16, 4, 0.95, 0, 0, 2).color(1, 0.75, 0.5).out(o3)

render()
