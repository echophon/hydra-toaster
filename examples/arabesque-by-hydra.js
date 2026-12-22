// arabesqueBy × Hydra.
//   o0 cv = another output (o1's figure): one arabesque times the other · o1 .spin() + .persist trails
//   o2 .lightAlpha() over an osc scene · o3 .modulate(noise) upstream: warps move the figure and its cv together
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 480, 5, 0.75, 0.23)

arabesqueBy(src(o1), 360, r, 0.006).color(1, 0.75, 0.3).out(o0)
arabesqueBy(noise(1, 0.05), 300, r, 0.004).spin(() => time * 0.1).color(0.4, 0.9, 1).persist(o1, 0.85).out(o1)
osc(5, 0.03, 1.2).color(0.4, 0.4, 0.4).layer(arabesqueBy(shape(100, 0, 1.5), 360, r, 0.004).color(1, 1, 0.6).lightAlpha()).out(o2)
arabesqueBy(gradient().g(), 360, r, 0.004).modulate(noise(2, 0.1), 0.03).color(1, 0.5, 0.9).out(o3)

render()
