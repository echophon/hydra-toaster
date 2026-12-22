// foldChain × Hydra.
//   o0 after voronoi: cell distances folded with phase into stages 1 and 3 (route 10), contour bands drift
//   o1 as a modulator: a folded noise (route 9) displaces an osc, so the warp has sharp creases
//   o2 after hv (a circle) and before lumaHue: spectral rings in counter-motion (route 7)
//   o3 as a key: a folded ramp pair keyed hard, then used to mask colour stripes
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const ph = () => time * 0.03

voronoi(5, 0.2, 0.3).foldChain(1, ph, 10, 4).color(1, 0.6, 0.3).out(o0)

osc(30, 0.02, 1.2).modulate(noise(2, 0.05).foldChain(1, ph, 9, 3), 0.08).out(o1)

ramps().hv(0, 2).foldChain(1, ph, 7, 4).lumaHue(0, 1, 1, 1).out(o2)

osc(40, 0.02, 1.5).mask(gradient().rotate(0.3).foldChain(1, ph, 121, 3).r().key(0.5, 30)).out(o3)

render()
