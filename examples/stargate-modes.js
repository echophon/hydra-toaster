// stargate modes — one argument at a time, each flying slowly forward over the same art (o0).
//   o0 the art: rows of light (→ rays down the walls) cut into segments (→ the shapes that fly at you), in colour gels
//   o1 smear 0 ↔ 0.15: sharp segments ↔ long streaks along the rays (a wider slit, a longer shutter)
//   o2 fan switching 1 ↔ 0 every 10 s (Hs 0.012): rays fill the frame top to bottom ↔ two flat walls of height Hs,
//      black above and below (values between mix the two mappings and are not a useful look)
//   o3 expo 0 ↔ 1: even light ↔ light falling off toward the near (outer) edges, so the glow gathers at the seam
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

noise(60, 0).scale(1, 120, 1).thresh(0.3, 0.15)                   // irregular rows → rays
  .mult(noise(30, 0).scale(1, 1, 0.2).thresh(0.4, 0.05))          // on/off segments → flight
  .mult(osc(4, 0, 2.4).rotate(1.5).saturate(2).brightness(0.4))   // gels: colour per band of rows
  .out(o0)

const travel = 4
const fly = () => (time * 0.025 * travel) % 1      // phase: about one art width every 10 s

stargate(o0, 0.02, 0.015, 0.008, 3, travel, fly, 0.7, 0, [0, 0.15].fast(0.095).smooth(), 12).out(o1)

stargate(o0, 0.02, 0.012, 0.008, 3, travel, fly, 0.7, 0, 0, 12, [1, 0].fast(0.2)).out(o2)

stargate(o0, 0.02, 0.015, 0.008, 3, travel, fly, [0, 1].fast(0.095).smooth(), 0, 0, 12).out(o3)

render()
