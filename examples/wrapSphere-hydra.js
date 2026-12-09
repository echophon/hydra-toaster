// wrapSphere × Hydra — o0 bg is this output's own last frame, faded: the globe leaves trails
//   o1 the globe, then repeat(3, 3) + scrollX: a drifting wall of globes (equal repeats keep them round) · o2 a flat globe wrapped in its own
//   last frame (spheres inside spheres) · o3 a live Hydra chain as the texture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

osc(12, 0.1, 1.5).modulate(noise(3, 0.2), 0.3).out(o3)

wrapSphere(o3, src(o0).scale(1.005).brightness(-0.01), 0.18, () => time, 0.4, 0.7, () => 0.5 + 0.32 * Math.sin(time * 0.8), () => 0.5 + 0.3 * Math.sin(time * 1.3)).out(o0)
wrapSphere(o3, solid(0.05, 0.05, 0.1), 0.42, () => time * 0.5, 0.3, 0.7).repeat(3, 3).scrollX(() => time * 0.03).out(o1)
wrapSphere(o2, osc(20, 0.05, 0.8), 0.42, () => time * 0.4, 0.3, 0).out(o2)

render()
