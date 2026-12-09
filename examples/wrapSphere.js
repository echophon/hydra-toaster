// wrapSphere — a Mirage-style globe: an output wrapped once round a sphere (equirectangular).
//   wrapSphere(tex, bg, radius, spin, tilt, light, cx, cy, rep)
//   o0 a lit, spinning globe · o1 tilting towards and away from the viewer, the picture wrapped twice
//   o2 flat (light 0), bouncing across the screen · o3 the source picture: a voronoi "planet map"
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

voronoi(8, 0.2, 0.3).color(0.3, 0.8, 0.4).add(noise(6, 0.1).color(0.2, 0.2, 0.6, 0), 0.6).out(o3)
const bg = () => gradient(0.2).color(0.15, 0.1, 0.3)

wrapSphere(o3, bg(), 0.42, () => time * 0.5, 0.3, 0.8).out(o0)
wrapSphere(o3, bg(), 0.4, () => time * 0.3, () => 0.9 * Math.sin(time * 0.5), 0.6, 0.5, 0.5, 2).out(o1)
wrapSphere(o3, bg(), 0.22, () => time, 0, 0, () => 0.5 + 0.3 * Math.sin(time * 0.9), () => 0.75 - 0.5 * Math.abs(Math.sin(time * 1.7))).out(o2)

render()
