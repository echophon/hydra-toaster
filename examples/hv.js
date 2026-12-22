// hv / logic — Analog logic. Continuous min = AND, max = OR, |a−b| = XOR, avg = mix.
//   <chain>.hv(mode, curve)    logic between the chain's own r (H) and g (V), centred and folded
//      mode 0 avg (diamond; circle with curve 2) · 1 min (cross) · 2 max (square) · 3 |h−v| (X)
//   <chain>.logic(other, mode)  the same operators between two chains, per channel
//   gradient() carries x in r and y in g, so gradient().hv() is a shape signal for .key / .fold
//   o0 one shape on a 2×2 grid, mode cycling · o1 rotated and folded: concentric squares
//   o2 logic AND: stripes only inside a triangle · o3 noise-warped ramps → a breathing shape
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// A 2×2 grid of ramp pairs (repeat) gives four copies of one shape. mode steps every 2 s
// (diamond → cross → square → X) and curve breathes around 2 (circle-ish in mode 0).
// A negative key gain keeps the *inside* (hv is 0 at the centre, 1 at the edge)
gradient().repeat(2, 2).hv([0, 1, 2, 3], () => 1.5 + 0.5 * Math.sin(time))
  .key(0.4, -24).color(1, 0.8, 0.3).out(o0)

// A rotated ramp pair gives a rotated shape; fold turns it into concentric copies
gradient().rotate(() => time * 0.1).hv(2).fold(4, () => -time * 0.2).color(0.4, 0.7, 1).out(o1)

// logic AND (min): an osc only where the triangle is lit
osc(40, 0.05, 1.5).logic(shape(3, 0.5, 0.02), 1).out(o2)

// Any two-channel chain becomes a shape: noise-warped ramps, keyed to a soft blob
gradient().modulate(noise(2, 0.2), 0.2).hv(0, 2).key(() => 0.3 + 0.1 * Math.sin(time), -6)
  .color(1, 0.4, 0.7).out(o3)

render()
