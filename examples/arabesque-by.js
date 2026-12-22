// arabesqueBy — arabesque with a per-pixel ratio: ratio + depth·cv.r, cv any chain.
//   arabesqueBy(cv, n, ratio, depth, radius, span, mx, my, spot, glow, gain, expo, strobe, cx, cy)   src
//   Each region of the screen runs the figure at its own moment, so the circles of a 1/q resonance
//   come apart in space. cv.r = 0 is exactly arabesque.
//   o0 a vertical ramp: the top runs ahead of the bottom · o1 a slow noise field · o2 a radial cv
//   o3 a thresholded osc: two interleaved phases of the same figure
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 360, 5, 0.75, 0.23)

arabesqueBy(gradient().g(), 360, r, 0.004).color(1, 0.75, 0.3).out(o0)
arabesqueBy(noise(1.5, 0.05), 360, r, 0.006).color(0.4, 0.9, 1).out(o1)
arabesqueBy(shape(100, 0, 1.5), 360, r, 0.005).color(0.8, 1, 0.6).out(o2)
arabesqueBy(osc(8, 0.02).thresh(0.5, 0), 360, r, 0.003).color(1, 0.5, 0.9).out(o3)

render()
