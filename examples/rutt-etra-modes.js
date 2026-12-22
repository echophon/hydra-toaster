// ruttEtra modes — one argument at a time, all on the same source (o0); ruttEtra reads its luminance.
//   o0 the source: soft drifting noise terrain with a bright disc gliding over it
//   o1 lines stepping 24 → 34 → 48 → 68 → 96 and back, 4 s each (depth 0.12): the number of scan lines (a
//      smooth sweep would slide every line across the screen)
//   o2 depth 0 ↔ 0.3: a flat raster ↔ each line lifted by the luminance under it (the Vasulka relief); the disc
//      rises as a hill
//   o3 intensity ↔ bright: each line as bright as the luminance under it (intensity 1.4, bright 0: the disc blazes,
//      the darker terrain fades) ↔ every line equally lit (intensity 0, bright 0.6: pure displacement)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

noise(2.5, 0.015).color(0.4, 0.4, 0.4).add(solid(0.42, 0.42, 0.42))
  .add(shape(40, 0.25, 0.25).scrollX(() => 0.3 * Math.sin(time * 0.15)), 0.5)
  .out(o0)

ruttEtra(o0, [24, 34, 48, 68, 96, 68, 48, 34].fast(0.5), 0.12, 1.2, 1.2, 0.05).out(o1)

ruttEtra(o0, 70, () => 0.15 - 0.15 * Math.cos(time * 0.15), 1.2, 1.2, 0.04).color(0.3, 1, 0.5).out(o2)

const k = () => 0.5 + 0.5 * Math.sin(time * 0.15)
ruttEtra(o0, 60, 0.15, 1.3, () => 1.4 * k(), () => 0.6 * (1 - k())).color(1, 0.7, 0.3).out(o3)

render()
