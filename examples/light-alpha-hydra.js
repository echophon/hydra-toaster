// lightAlpha × Hydra — the same light, composited in different ways.
//   o0 two figures stacked with layer: each stays visible where the other is dark
//   o1 into mask(): alpha-free, but the light picks the pixels of a scene (a light-shaped window)
//   o2 lightAlpha into feedback: a trail layered over a fading copy of itself
//   o3 after .tube(): shape the light first, then lay it over a gradient
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 600, 6, 0.75, 0.23)

solid(0.05, 0.05, 0.1).layer(whitney(720, r, 0.45, 1, 0.003).color(1, 0.4, 0.3).lightAlpha())
  .layer(arabesque(360, r, 0.3, 3, 1, 1, 0.003).color(0.3, 0.8, 1).lightAlpha()).out(o0)

osc(30, 0.05, 1.3).mask(whitney(720, r, 0.45, 1, 0.006, 1, 3)).out(o1)

src(o2).scale(1.01).color(0.95, 0.95, 0.95).layer(arabesque(240, r, 0.25, 3).color(0.6, 1, 0.5).lightAlpha()).out(o2)

gradient(1).color(0.6, 0.6, 0.6).layer(whitney(720, r, 0.45, 1, 0.003, 1, 4).tube(0.6, 0.6, 1.3).color(1, 0.9, 0.6).lightAlpha()).out(o3)

render()
