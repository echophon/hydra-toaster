// nam — non-additive mix: the whole pixel of the brighter (mode 0) or darker (mode 1) source wins.
//   o0 brighter of osc and a shape · o1 darker of the same · o2 soft 0.15 (a smooth luma crossfade)
//   o3 for contrast: the per-channel max, as blend modes do it, mixes the hues (built-in add + clamp)
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const P = () => osc(10, 0.08, 1.4).rotate(0.3)
const Q = () => shape(5, 0.35, 0.2).rotate(() => time * 0.3).color(1, 0.9, 0.2).add(noise(3, 0.1).color(0.3, 0.1, 0.6, 0))

P().nam(Q()).out(o0)
P().nam(Q(), 1).out(o1)
P().nam(Q(), 0, 0.15).out(o2)
P().add(Q()).out(o3)

render()
