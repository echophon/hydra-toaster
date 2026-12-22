// stargate × Hydra — the art is any Hydra chain rendered to an output; the corridor is a src, so coord and colour
// functions after it act on the finished exposure.
//   o0 the art, all Hydra: colour rows (an osc turned 90°, masked by stretched noise) cut by noise-bent bars
//   o1 a closed box: two calls added, fan 0 — left/right walls (vertical 0) and floor/ceiling (vertical 1, h and Hs
//      swapped), so the four walls meet on the screen's diagonals; side walls warm, floor and ceiling cool
//   o2 a light-speed trail: each pass adds a slightly enlarged, turned copy of the last frame (monitor → .spin, gain
//      0.75; smear 0.05 softens the segments first), so streaks smear outward along the flight and curl; .vidicon(o2, 0, 0) lets the trails fade to black
//   o3 floor and ceiling (vertical 1) → .modulate(noise) → .color(1.6) → .colorize(): the modulate bends the screen
//      before the corridor is computed, so the horizon ripples; the colorizer then slices its light, the glowing
//      horizon on top
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(60, 0.01, 1.2).rotate(Math.PI / 2)                                        // colour rows → rays
  .mult(noise(80, 0).scale(1, 160, 1).thresh(0.25, 0.15))                    // irregular, sparse rows
  .mult(osc(75, 0.02, 0).thresh(0.6, 0.1).modulate(noise(3, 0.02), 0.08))     // bent bars → flying shapes
  .out(o0)

const travel = 4
const fly = () => (time * 0.02 * travel) % 1
const h = 0.02, Hs = h * 9 / 16       // wall |y| < (Hs/h)·|x|: the slope of the screen's diagonal

stargate(o0, h, Hs, 0.008, 3, travel, fly, 0.7, 0, 0, 10, 0).color(1, 0.75, 0.5)
  .add(stargate(o0, Hs, h, 0.008, 3, travel, fly, 0.7, 1, 0, 10, 0).color(0.5, 0.75, 1))
  .out(o1)

stargate(o0, h, 0, 0.008, 3, travel, fly, 0.7, 0, 0.05, 10)
  .add(monitor(o2, 0, 1).spin(0.002, 1.01).color(0.72, 0.72, 0.76))
  .vidicon(o2, 0, 0)
  .out(o2)

stargate(o0, h, 0, 0.008, 3, travel, fly, 0.7, 1, 0, 10)
  .modulate(noise(1.5, 0.02), 0.03)
  .color(1.6, 1.6, 1.6)
  .colorize()
  .out(o3)

render()
