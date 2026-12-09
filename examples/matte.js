// matte — any chain as a wipe pattern (the Toaster's key pictures, Grass Valley's range extension).
//   a.layer(b.matte(pattern, t, soft, invert, steps))   pattern luma = when each pixel switches
//   t 0 = all A, t 1 = all B, clean at any softness · the key goes to alpha, so layer() mixes exactly
//   o0 a bar wipe (gradient) · o1 an iris opening from the centre (shape, inverted)
//   o2 an organic wipe from noise, quantised to the Toaster's 16 levels · o3 a luma wipe:
//      B arrives in the order of its own brightness
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
// t: a triangle 0 → 1 → 0 over 8 s, held briefly at each end
const t = () => Math.min(1, Math.max(0, 1.2 * (1 - Math.abs(1 - 2 * ((time / 8) % 1))) - 0.1))

A().layer(B().matte(gradient().r(), t, 0.05)).out(o0)

A().layer(B().matte(shape(100, 0, 1.5), t, 0.03, 1)).out(o1)

A().layer(B().matte(noise(3, 0.1), t, 0.15, 0, 16)).out(o2)

A().layer(B().matte(B(), t, 0.1)).out(o3)

render()
