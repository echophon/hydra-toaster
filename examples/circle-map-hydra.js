// circleMap × Hydra — one pass of the map as a colour stage (no loop): it adds Ω and bends the tones
// with a sine, wrapping at 1, so smooth inputs get folds and sharp phase-wrap edges.
//   o0 on video-like input: osc + modulate, Ω turning slowly
//   o1 circleMapBy with Ω from an osc: bands of different offset drifting across a gradient
//   o2 on a Whitney figure's glow: bright cores wrap around to dark (a contour look)
//   o3 after .kaleid(): the wraps become rings, K breathing
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

osc(4, 0.05, 1.2).modulate(noise(2, 0.1), 0.2).circleMap(1.2, () => time * 0.03).out(o0)
gradient(1).circleMapBy(osc(3, 0.05), 0.9, 0.9, 0, 0.5).out(o1)
whitney(720, tonic(1 / 600, 6, 0.75, 0.23), 0.45, 1, 0.012, 1, 6).circleMap(0.6, 0.1).color(1, 0.8, 0.5).out(o2)
shape(100, 0, 1.5).kaleid(6).circleMap(() => 0.7 + 0.5 * Math.sin(time * 0.3), 0.2).color(0.5, 0.8, 1).out(o3)

render()
