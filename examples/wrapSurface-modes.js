// wrapSurface modes
//   o0 the five shapes in turn, 5 s each: cylinder · cone · torus · spiky sphere · waving sheet
//   o1 a torus: amt (tube radius) sweeping, light toggling 0 ↔ 1 every 3 s (flat vs shaded)
//   o2 a still cylinder: phase slides the texture round it, rep 1 → 4 every 4 s, dist 1.2 ↔ 4
//      (strong vs weak perspective)
//   o3 the texture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

osc(30, 0.02, 1).kaleid(4).add(shape(4, 0.3).color(1, 1, 1), 0.3).out(o3)
const bg = () => solid(0.08, 0.08, 0.12)
const S = () => Math.floor(time / 5) % 5

wrapSurface(o3, bg(), S, () => (S() === 4 ? 0.35 : 0.27), () => [0.3, 0.3, 0.1, 0.08, 0.05][S()], 0.35, () => time * 0.3, 0, () => time * 0.2).out(o0)
wrapSurface(o3, bg(), 2, 0.25, () => 0.05 + 0.1 * (0.5 + 0.5 * Math.sin(time * 0.5)), 1.0, 0.4, 0, 0, 1, () => Math.floor(time / 3) % 2).out(o1)
wrapSurface(o3, bg(), 0, 0.22, 0.3, 0.35, 0, 0, () => time * 0.1, () => 1 + Math.floor(time / 4) % 4, 0.6, () => 2.6 + 1.4 * Math.sin(time * 0.3)).out(o2)

render()
