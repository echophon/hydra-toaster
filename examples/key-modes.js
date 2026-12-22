// key modes — gain, outline, inversion and keyBy on one radial ramp.
//   o0 gain stepping 1 → 2 → 4 → 8 → 16 → 64: from a soft glow to a hard edge
//   o1 outline: the contour line's width ≈ 2/gain, gain sweeping 4…32
//   o2 negative gain inverts the key (alpha too): flips every π seconds
//   o3 keyBy: an osc CV displaces the threshold, depth sweeping −1…1
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const disc = () => shape(100, 0, 1.5)
disc().key(0.5, [1, 2, 4, 8, 16, 64]).out(o0)

disc().key(0.5, () => 18 + 14 * Math.sin(time), 1).color(0.4, 1, 0.6).out(o1)

disc().key(0.5, [12, -12].fast(0.6)).color(1, 0.6, 0.3).out(o2)

disc().keyBy(osc(8, 0.1), 0.5, 16, () => Math.sin(time * 0.5)).color(0.5, 0.7, 1).out(o3)

render()
