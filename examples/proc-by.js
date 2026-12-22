// procBy — a proc amp whose four controls are set per pixel by another chain (a patch cable into each CV
// input). m = luma(cv) − ½; each argument is a depth:
//   <chain>.procBy(cv, contrast, bright, hue, sat)    gain 1 + 2·contrast·m · offset bright·m
//                                                     hue turn hue·m turns (luma-exact) · saturation 1 + 2·sat·m
//   Hydra's contrast/brightness/hue/saturate take one value per frame; this takes a picture.
//   o0 osc stripes set contrast and hue of a colour noise field · o1 a picture into its own contrast: solarization
//   o2 folded rings set saturation · o3 a moving gradient sets brightness and hue
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

noise(3, 0.1).color(1, 0.6, 0.3).procBy(osc(20, 0.05).rotate(() => time * 0.1), 1, 0, 0.5).out(o0)

const v = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3).add(osc(4, 0.1, 1.2), 0.5)
v().procBy(v(), () => 2 + Math.sin(time * 0.5)).out(o1)

osc(10, 0.05, 1.2).procBy(shape(100, 0, 1.5).fold(4, () => time * 0.2), 0, 0, 0, 3).out(o2)

osc(30, 0.02, 1).procBy(gradient().r().scrollX(() => time * 0.1), 0, 0.8, 1).out(o3)

render()
