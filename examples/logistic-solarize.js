// logistic as a solarizer — the map run several times on a picture, instead of in a loop.
//   .logistic(r, steps, luma)   steps = how many times the map runs (each doubles the tone folds, and they crowd
//   toward white, where a plain .fold spaces them evenly) · luma 1 = fold the brightness only, colours stay
//   o0 one step, brightness only · o1 steps sweeping 1 ↔ 4: folds open out of the highlights
//   o2 per channel, 2 steps: false colour · o3 the picture
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// A stand-in picture: swap this line for s0.initCam() and src(s0).out(o3) to use a camera.
osc(5, 0.04, 1.1).modulate(noise(2, 0.08), 0.35).layer(shape(100, 0.35, 0.4).luma(0.05, 0.3).color(1, 0.7, 0.5)).out(o3)

src(o3).logistic(3.9, 1, 1).out(o0)
src(o3).logistic(3.8, () => 2.5 - 1.5 * Math.cos(time * 0.25), 1).out(o1)
src(o3).logistic(3.9, 2).out(o2)

render()
