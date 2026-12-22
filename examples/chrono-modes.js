// chrono modes — one argument at a time on the same subject.
//   o0 the recorded subject: a ball swinging on a slow arc over a dim grid
//   o1 K 1 → 12 exposures (one more each second, then back to 1), every 4 frames, plate mode
//   o2 every 1 → 5 frames between 10 exposures: the copies spread from a smear into separate balls
//   o3 mode, 5 s each: 0 plate (copies on a clean grid) · 1 mean (copies faint, grid kept) · 2 lighten (copies at
//      their own brightness, each older one dimmer by decay 0.85)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// scrollX > 0 moves left, scrollY > 0 moves up: the ball swings like a pendulum, lowest at the centre
shape(4, 0.9, 0.01).repeat(8, 5).invert().color(0.12, 0.12, 0.15)
  .add(shape(32, 0.07, 0.01).scale(1, 9 / 16, 1)
    .scroll(() => 0.35 * Math.sin(time * 1.2), () => -0.2 + 0.3 * Math.sin(time * 1.2) ** 2).color(1, 0.75, 0.35))
  .out(o0)
timeHistory.record(o0)

solid(1).chrono(() => 1 + Math.floor(time % 12), 4, 0.9).out(o1)
solid(1).chrono(10, () => 3 - 2 * Math.cos(time * 0.3), 0.9).out(o2)
solid(1).chrono(10, 4, 0.85, 0, 0, [0, 1, 2].fast(0.4)).out(o3)

render()
