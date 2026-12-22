// remap / polar — coordinates as signals. remap reads a chain at the absolute position (r, g)
// that another chain computes; polar converts a ramp pair between cartesian and (radius, angle).
//   <chain>.remap(coords, amount)   st' = mix(st, coords.rg, amount) · remap(gradient()) = identity
//   <chain>.polar(dir, cx, cy)      dir 0 (x, y) → (radius, angle) · dir 1 the inverse
//   circles on a wide frame: gradient().scale(1, () => height / width, 1).polar()
//   o0 a scene mirrored into tiles by remap(gradient().fold()) · o1 an osc wrapped into spokes
//   o2 a disc scene unrolled by polar(1) · o3 a checkerboard morphing into a polar grid
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const square = () => gradient().scale(1, () => height / width, 1) // aspect-corrected ramp pair
const scene = () => shape(3, 0.3, 0.01).rotate(() => time * 0.2).color(1, 0.8, 0.2)
  .add(osc(8, 0.1, 1).mult(shape(100, 0.6, 0.3)).color(0.6, 0.6, 0.6))

// fold on the ramp pair = mirror tiles of the scene (a scroll generator's Mirror mode); phase scrolls them
scene().remap(gradient().fold(1.5, () => time * 0.05)).out(o0)

// An osc turned to vary along y, then wrapped: y becomes the angle, so its stripes are spokes.
// 2π·8 rad/unit = exactly 8 cycles around the circle, so there's no seam; osc's sync spins it
osc(2 * Math.PI * 8, 0.1, 1.2).rotate(Math.PI / 2).remap(square().polar()).out(o1)

// polar(1): screen x is read as radius and y as angle, so a disc scene unrolls into a strip;
// the rotating triangle becomes a travelling wave, the concentric rings become columns
scene().add(gradient().hv(0, 2).fold(5, () => -time * 0.2).color(0.12, 0.24, 0.4))
  .remap(gradient().polar(1)).out(o2)

// amount sweeps 0 → 1: a scanOsc checkerboard (H × V square waves, XOR) bends into a polar grid
scanOsc(6, 0, 1, 3).logic(scanOsc(() => 4 / height, 0, 2, 3), 3)
  .remap(square().polar(), () => 0.5 + 0.5 * Math.sin(time * 0.5)).color(0.5, 1, 0.7).out(o3)

render()
