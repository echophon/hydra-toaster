// columnHist × Hydra.
//   o0 a waveform-monitor view of live Hydra video (o3): each column's tones, as on a studio scope
//   o1 the bifurcation diagram laid over its own (dimmed) lattice with .lightAlpha()
//   o2 the lattice for o1: r 2.9 → 3.6, f∘f per step, so still bands · o3 the video o0 reads
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { kick, step } = hydraToaster
const k = kick()
const s = step(8, 3)
const seed = () => gradient(0).g().color(0.8, 0.8, 0.8).add(solid(0.1, 0.1, 0.1))

osc(8, 0.05, 1.2).modulate(noise(2, 0.2), 0.2).out(o3)
columnHist(o3, 64, 0.01, 8).color(0.5, 1, 0.6).out(o0)
src(o2).blend(src(o2).logisticBy(gradient(0).r(), 2.9, 3.6).logisticBy(gradient(0).r(), 2.9, 3.6).grain(0.002), s).blend(seed(), k).out(o2)
src(o2).color(0.3, 0.3, 0.4).layer(columnHist(o2, 64, 0.004).color(1, 0.8, 0.4).lightAlpha()).out(o1)

render()
