// slit-scan × Hydra — strip cameras on Hydra sources, no frame history needed (strip writes a band of the present
// into the past). See slitscan-modes.js for the time-map side.
//   o0 a time-lapse photo-finish: hydraToaster.step(8) gates the update, so 8 times a second the record moves
//      width/240 px and the subject's centre line is written at the leading edge; the direction turns every 15 s
//      (angle 0 left, 0.25 up, 0.5 right, 0.75 down; the scroll before the strip brings the centre to that edge)
//   o1 a scanning slit (px 0): nothing moves, a 3-px slit descends the frame every 12 s and leaves each row as it passes
//   o2 a time-smeared scanner (px 1): the same kind of slit sweeps left to right every 12 s while the record moves left,
//      so each sweep is stretched across time and slanted
//   o3 a circular time-lapse: 5 times a second the record is pushed height/300 px outward (.unwrap → .scrollY → .wrap on
//      monitor(o3)) and a small disc of the subject is laid at the centre, so its edge grows outward as rings
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { step } = hydraToaster

const subject = () => shape(4, 0.7, 0.01).scale(1, 0.05, 1).rotate(() => time * 0.35).color(1, 0.85, 0.4)
  .add(shape(30, 0.12, 0.02).scroll(() => 0.25 * Math.cos(time * 0.3), () => 0.2 * Math.sin(time * 0.45)).color(0.3, 0.7, 1))
  .add(osc(10, 0.03, 1.3).modulate(noise(2, 0.04), 0.2), 0.3)

const dir = () => Math.floor(time / 15) % 4                       // 0 left, 1 up, 2 right, 3 down
const s8 = step(8)
const px = () => Math.ceil(width / 240)                            // 8 px a step at 1920 wide: a screen in 30 s
src(o0).blend(subject()
  .scroll(() => dir() % 2 ? 0 : 0.5, () => dir() % 2 ? 0.5 : 0)
  .strip(o0, px, () => dir() * 0.25), s8).out(o0)

subject().strip(o1, 0, 0.25, () => (time / 12) % 1, 3).out(o1)

subject().strip(o2, 1, 0, () => (time / 12) % 1, 3).out(o2)

const A = [0.5, 0.5, 0, 1.1, 1]
const s5 = step(5)
src(o3).blend(monitor(o3, 0, 1).unwrap(...A).scrollY(-1 / 330).wrap(...A)
  .layer(subject().mask(shape(100, 0.07, 0.01).scale(1, () => height / width, 1))), s5).out(o3)

render()
