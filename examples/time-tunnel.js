// timeTunnel — Doctor Who (1973 titles): a circular slit-scan tunnel that twists as it recedes.
//   timeTunnel(art, R, near, far, travel, phase, expo, twist, spin, smear, taps)
//   phase ↑ flies forward · twist = turns per e-fold of depth (log spiral) · spin rotates it all
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Artwork: art y wraps around the tunnel, art x runs down its length.
// Rows of light become streaks around the wall; their on/off segments rush at the camera.
noise(160, 0).scale(1, 300, 1).thresh(0.3, 0.15).color(0.35, 0.55, 1.7)     // dense blue streaks
  .add(noise(60, 0).scale(1, 150, 1).scrollY(0.4).thresh(0.45, 0.08).color(0.9, 0.35, 1.6))  // violet
  .mult(noise(40, 0).scale(1, 1, 0.2).thresh(0.3, 0.05))                     // segments → motion
  .add(noise(30, 0).scale(1, 100, 1).scrollY(0.8).thresh(0.7, 0.03).color(1.3, 1.3, 1.6), 0.8)  // white-hot
  .out(o1)

const travel = 4                      // art widths per unit depth: more segments per streak
const fly = () => time * 0.05 * travel
const spin = () => time * 0.03

timeTunnel(o1, 0.02, 0.008, 3, travel, fly, 0.7, 0.025, spin, 0, 12)
  .out(o0)

// Glow: a slightly enlarged, rotated, blue-tinted echo of the last frame
src(o0).add(src(o2).scale(1.012).rotate(0.004).color(0.6, 0.65, 0.85), 0.6).out(o2)
render(o2)
