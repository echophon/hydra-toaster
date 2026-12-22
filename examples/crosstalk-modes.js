// crosstalk modes — one coupling at a time, each swinging slowly, on six colour bars (top) over a grey ramp 0 → 0.6 (bottom: room to brighten).
//   o0 rg 0 ↔ 0.8: red gains a share of green, so green → yellow, cyan → white, and grey turns warm
//   o1 br 0 ↔ 0.8: blue gains a share of red, so red → magenta, yellow → white
//   o2 gb 0 ↔ −0.8: negative, green loses a share of blue, so cyan → blue and the grey ramp → magenta
//   o3 all six equal, c −0.3 ↔ 0.3: c > 0 washes every colour toward grey (and brightens it), c < 0 strips it to primaries
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
// colour bars over a grey ramp, alpha 1 (mult would ramp the alpha too)
const bars = () => osc(2 * Math.PI, 0, 2.094).contrast(4)
  .layer(gradient(0).r().color(0.6, 0.6, 0.6, 0).add(solid(0, 0, 0, 1)).mask(gradient(0).g().thresh(0.5, 0)))

bars().crosstalk([0, 0.8].fast(0.19).smooth()).out(o0)
bars().crosstalk(0, 0, 0, 0, [0, 0.8].fast(0.19).smooth()).out(o1)
bars().crosstalk(0, 0, 0, [0, -0.8].fast(0.19).smooth()).out(o2)
const c = [-0.3, 0.3].fast(0.19).smooth()
bars().crosstalk(c, c, c, c, c, c).out(o3)

render()
