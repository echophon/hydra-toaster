// ramps — a video synth's ramp generator + angle rotation. r = H, g = V, b = H/V blended at an angle.
//   ramps(mirror, curve, angle, edge, x, y)   mirror 1 H / 2 both · curve exponent · angle in degrees
//   edge past the frame: 0 wrap · 1 mirror · 2 blank · x, y = phase offsets (see scrolls.js)
//   A drop-in for gradient() in front of .hv / .polar / .remap / .fold
//   o0 the angled ramp (b) turning, folded · o1 curve warping the spacing of diamond rings
//   o2 ramps as remap coordinates: mirror edges + scale + rotate = a kaleidoscope · o3 rgb as is
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// .b() takes the Angles output alone; the angle sweeps a full turn every 18 s
ramps(0, 1, () => time * 20).b().fold(4, () => time * 0.1).color(1, 0.6, 0.2).out(o0)

// Both ramps mirrored (peak at the centre), angled 45° = their average: diamond rings.
// curve < 1 crowds the rings toward the edge, > 1 toward the centre
ramps(2, () => 1 + 0.8 * Math.sin(time * 0.5), 45).b().fold(4).color(0.3, 0.8, 1).out(o1)

// Mirror edges never break, so scaled and rotated ramps tile seamlessly as coordinates
osc(30, 0.05, 1.2).modulate(noise(2, 0.1), 0.1)
  .remap(ramps(0, 1, 0, 1).scale(() => 0.4 + 0.25 * Math.sin(time * 0.3)).rotate(() => time * 0.05))
  .out(o2)

// The raw generator as colour: H mirrored in red, V in green, a turning angled ramp in blue
ramps(1, 1, () => time * 30).out(o3)

render()
