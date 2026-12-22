// whitneyBy modes — the same figure (ratio easing through 1/6) under four control chains.
//   o0 depth sweeping 0 → 0.004 with a horizontal ramp: from plain whitney to a left/right shear
//   o1 cv = vertical ramp · o2 cv = noise · o3 cv = thresholded osc: two interleaved phases (a hard canon)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const r = () => 1 / 6 + 0.002 * Math.sin(time * 0.2)
const W = (cv, d = 0.002) => whitneyBy(cv, 360, r, d, 0.45, 1, 0.003)

W(gradient().r(), () => 0.002 + 0.002 * Math.sin(time * 0.5)).color(0.6, 0.9, 1).out(o0)
W(gradient().g()).color(1, 0.7, 0.3).out(o1)
W(noise(2, 0.1)).color(0.5, 1, 0.6).out(o2)
W(osc(6, 0.02).thresh(0.5, 0)).color(1, 0.5, 0.9).out(o3)

render()
