// wrapSurface — Mirage-style shapes: an output wrapped round a cylinder, cone, torus, spiky
// sphere or a waving sheet, ray-cast per pixel, so the shape hides its own far side.
//   wrapSurface(tex, bg, shape, size, amt, rx, ry, rz, phase, rep, light, dist)
//     shape 0 cylinder · 1 cone · 2 torus · 3 spiky sphere · 4 waving sheet
//   o0 a cylinder turning slowly · o1 a torus tumbling · o2 the spiky sphere (the Mirage demo)
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

// the texture (o3): diamond bands with a bright square, so the wrap is easy to follow
osc(30, 0.02, 1).kaleid(4).add(shape(4, 0.3).color(1, 1, 1), 0.3).out(o3)
const bg = () => solid(0.08, 0.08, 0.12)

wrapSurface(o3, bg(), 0, 0.25, 0.3, 0.3, () => time * 0.3).out(o0)
wrapSurface(o3, bg(), 2, 0.28, 0.1, () => 0.8 + 0.4 * Math.sin(time * 0.2), () => time * 0.25).out(o1)
wrapSurface(o3, bg(), 3, 0.25, 0.08, 0.3, () => time * 0.2, () => time * 0.07).out(o2)

render()
