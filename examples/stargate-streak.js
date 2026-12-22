// Title sequence: a streaked title flies out of the 2001 stargate corridor.
//   o1 art · o0 corridor (stargate) · o3 title (hydra-text) · o2 composite (shown)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
await loadScript('https://cdn.jsdelivr.net/gh/geikha/hyper-hydra@2c62e3f244091a121c5aa6aa6237c2b723ed6a21/hydra-text.js')

// Corridor art: rows of light (rays) cut into segments (motion), in cool gels so the title reads
noise(80, 0).scale(1, 160, 1).thresh(0.3, 0.15)
  .mult(noise(40, 0).scale(1, 1, 0.2).thresh(0.4, 0.05))
  .mult(osc(3, 0, 1.2).rotate(1.5).color(0.5, 0.8, 1.6).saturate(1.6).brightness(0.3))
  .out(o1)

const travel = 4
const fly = () => time * 0.12 * travel
stargate(o1, 0.02, 0.015, 0.008, 3, travel, fly, 0.7, 0, 0, 12)
  .out(o0)

// Title move, repeating every 6 s: flies in from the vanishing point for 4 s, then holds.
const cycle = 6, flight = 4
const k = () => Math.min((time % cycle) / flight, 1)            // 0 → 1, then holds at 1
const size = () => 0.06 * Math.pow(1 / 0.06, k())               // exponential, i.e. constant speed toward camera
// Trails point back into the corridor (Z > 0, inward) while it moves; they fade out on the hold
const Z = () => k() < 1 ? 0.7 : Math.max(0, 0.7 - ((time % cycle) - flight) * 0.5)

text('SUPER', { font: 'serif', fontStyle: 'bold', fontSize: '70%' }).scale(size).out(o3)

src(o0).color(0.55, 0.55, 0.65)                                 // corridor sits back behind the title
  .add(pathStreak(o3, 96, Z, 0, 0, 0, 0.85).color(0.6, 1.2, 4.0))   // blue streak
  .add(src(o3))                                                 // crisp title on top
  .out(o2)

render(o2)
