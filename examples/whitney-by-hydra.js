// whitneyBy × Hydra.
//   o0 .spin(): rotates and stays round on a wide canvas (rotate() would squash it)
//   o1 .persist trails: the bent spirals leave phosphor streaks
//   o2 cv = another output: the spiral in o0, so one Whitney figure times the other
//   o3 .modulate(noise) before it: upstream coordinate warps move the figure and its cv together
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 600, 6, 0.75, 0.23)

whitneyBy(noise(1, 0.05), 1200, r, 0.003, 0.47, 1, 0.0025).spin(() => time * 0.1).color(0.6, 0.9, 1).out(o0)

whitneyBy(shape(100, 0, 1.5), 360, r, 0.002, 0.45, 1, 0.003).color(1, 0.6, 0.2).persist(o1, 0.9).out(o1)

whitneyBy(src(o0), 360, r, 0.004, 0.45, 1, 0.003).color(0.5, 1, 0.6).out(o2)

whitneyBy(osc(4, 0.1), 720, r, 0.002, 0.45, 1, 0.003).modulate(noise(2, 0.1), 0.04).color(1, 0.5, 0.9).out(o3)

render()
