// lumaHueBy — lumaHue with the hue angle patched in per pixel: chroma turns by
// depth·(luma(cv) − ½) + spread·(Y − ½) turns, so another picture decides where the hues go.
// Luma (YIQ) is left exactly as it was.
//   <chain>.lumaHueBy(cv, depth, spread, sat)   spread 0 = a pure CV-driven hue turn
//   o0 slow osc stripes as the CV: a flat orange field turns through the spectrum, stripe by stripe
//   o1 spectral rings (lumaHue colorize) turned half a turn inside a slowly rotating square
//   o2 a horizontal ramp as the CV: orange stripes take one full hue turn from left to right, drifting with hydraToaster.accum
//   o3 a slow noise CV: soft islands of shifted hue drift over orange osc stripes
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

solid(0.8, 0.45, 0.2).add(noise(2, 0.03).color(0.15, 0.15, 0.15, 0)).lumaHueBy(osc(4, 0.03).rotate(() => time * 0.05), 1, 0).out(o0)

shape(100, 0, 1.5).fold(2).lumaHue(0, 0, 1, 1)
  .lumaHueBy(shape(4, 0.35, 0.05).rotate(() => time * 0.1), 1, 2).out(o1)

osc(6, 0.02, 0).rotate(1.2).color(1, 0.5, 0.2).lumaHueBy(ramps(0, 1, 0, 0, hydraToaster.accum(0.05, 1)).r(), 1, 0).out(o2)

osc(20, 0.03, 0).color(1, 0.5, 0.2).lumaHueBy(noise(1.5, 0.05), 1.5, 0).out(o3)

render()
