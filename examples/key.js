// key / keyBy — the linear key: k = clamp(½ + gain·(luma − th)), gain 1 soft … 64 hard.
//   <chain>.key(th, gain, outline)          outline 1 = a contour line of width ≈ 2/gain · gain < 0 inverts
//   <chain>.keyBy(cv, th, gain, depth, outline)   threshold displaced per pixel by cv's luma
//   Output vec4(k): the fill is Hydra's own compositing, fg.mask(k) or bg.layer(fg.mask(k))
//   o0 topographic lines (fold → key outline) · o1 a gain sweep, soft ↔ hard
//   o2 keyBy: a noise CV moves the threshold · o3 keyed fill, outline and an inverted key, layered
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// fold makes iso-brightness rings; the outline key turns each into a thin contour line
noise(2, 0.05).fold(3, () => time * 0.05).key(0.5, 14, 1).color(0.4, 1, 0.6).out(o0)

// The same shape keyed with gain swept from 1 (a soft glow) to 32 (a hard edge)
osc(30, 0.1, 1.2).mask(shape(4, 0.5, 0.4).key(0.5, () => 16.5 + 15.5 * Math.sin(time))).out(o1)

// keyBy: a moving noise CV displaces the threshold of a radial ramp, so the edge boils
osc(12, 0.05, 2).mask(shape(100, 0, 1.2).keyBy(noise(4, 0.3), 0.45, 24, 0.5)).out(o2)

// Keys as mattes for layer(): a fill keyed by noise, then the same key's outline in white on top.
// A negative gain inverts the key, alpha included
const field = () => noise(2.5, 0.1)
gradient().hv(2).fold(3, () => time * 0.1).color(0.15, 0.3, 0.7)
  .layer(osc(50, 0.03, 0).color(1, 0.5, 0.2).mask(field().key(0.2, 20)))
  .layer(solid(1, 1, 1).mask(field().key(0.2, 12, 1)))
  .layer(solid(0, 0, 0).mask(field().key(-0.4, -20)))
  .out(o3)

render()
