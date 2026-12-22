// tube × Hydra.
//   o0 on a Whitney figure: gamma below 1 lifts the faint glow, the knee keeps the cores from blocking up
//   o1 after kaleid + modulate: the curve as a look on a moving pattern (invert 1 = a soft negative)
//   o2 inside .persist trails: each pass through the knee compresses highlights, so trails keep their shape
//   o3 before thresh: gamma moves where the threshold falls on a smooth ramp
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

whitney(600, tonic(1 / 1500, 6, 0.75, 0.23), 0.47, 1, 0.0025, 1, 3).tube(0.6, 0.7, 1.2).color(0.6, 0.9, 1).out(o0)

osc(12, 0.05, 1.3).kaleid(5).modulate(noise(2, 0.1), 0.1).tube(0.8, 0.85, 1.4, 0, 1).out(o1)

oscillon(3, 2, () => time, 0, 0.4).phosphor(2, 1, 0.6, 0.2).persist(o2, 0.9).tube(1, 0.6).out(o2)

shape(100, 0, 1.5).tube(() => Math.pow(3, Math.sin(time * 0.5)), 1).thresh(0.5, 0.02).color(1, 0.6, 0.3).out(o3)

render()
