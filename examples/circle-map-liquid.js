// circleMap as liquid light — the map run on a picture with wave 1, which turns the hard edge where the phase
// wraps into a smooth crest.
//   .circleMap(K, omega, steps, luma, wave)
//   o0 K 0.8, 2 steps, omega drifting: oily bands that flow through the tones (K above 1 locks them into flat areas)
//   o1 the same with wave 0: the hard edges · o2 brightness only, so the picture keeps its colours
//   o3 the picture
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// A stand-in picture: swap this line for s0.initCam() and src(s0).out(o3) to use a camera.
osc(5, 0.04, 1.1).modulate(noise(2, 0.08), 0.35).layer(shape(100, 0.35, 0.4).luma(0.05, 0.3).color(1, 0.7, 0.5)).out(o3)

const drift = () => (time * 0.04) % 1
src(o3).circleMap(0.8, drift, 2, 0, 1).out(o0)
src(o3).circleMap(0.8, drift, 2, 0, 0).out(o1)
src(o3).circleMap(0.8, drift, 2, 1, 1).out(o2)

render()
