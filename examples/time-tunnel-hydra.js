// timeTunnel × Hydra — the art is any Hydra chain in an output; the tunnel is a src, so Hydra and this package's
// functions take the finished tunnel further.
//   o0 the art, all Hydra: rainbow rows (an osc turned 90°) cut by noise-bent bars that drift, so rings of light
//      pulse as they fly
//   o1 the tunnel (twist 0.02, spinning slowly) → .modulate(noise): modulate bends the screen coordinates before the
//      tunnel is computed, so its axis snakes like a camera steering through it
//   o2 o1 → pathStreak (zoom −0.3, rotate 0.03): the finished tunnel streaked again along its own rays and twist,
//      an open shutter on top of the slit-scan, with the sharp tunnel added back at 0.5
//   o3 o1 → .unwrap(): the inverse of the tunnel's polar mapping, so the art reappears turned 90° — rings become
//      rows, the flight becomes rows sliding down, and the snaking becomes a wave across them
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(40, 0.01, 1.3).rotate(Math.PI / 2)                                       // rainbow rows → rings
  .mult(noise(60, 0).scale(1, 120, 1).thresh(0.2, 0.15))                    // sparse, irregular rows
  .mult(osc(50, 0.015, 0).thresh(0.55, 0.15).modulate(noise(2, 0.02), 0.1))  // drifting bent bars → flight
  .out(o0)

const travel = 3
const fly = () => (time * 0.03 * travel) % 1

timeTunnel(o0, 0.02, 0.008, 3, travel, fly, 0.7, 0.02, () => time * 0.01, 0, 12)
  .modulate(noise(0.8, 0.02), 0.04)
  .out(o1)

pathStreak(o1, 64, -0.3, 0.03, 0, 0, 0.8).add(src(o1), 0.5).out(o2)

src(o1).unwrap(0.5, 0.5, 0.03, 0.5).out(o3)

render()
