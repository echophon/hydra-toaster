// accum × Hydra — in any float argument of built-in or package functions.
//   o0 feedback spin with an accelerating rotation: src(o0).rotate(accum) · o1 fold phase
//   o2 howlround's per-line shift integrating · o3 two accumulators for scrollX / scrollY at varying speeds
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { accum } = hydraToaster

src(o0).scale(1.01).rotate(accum(() => 0.01 * Math.sin(time * 0.2), 0)).color(0.97, 0.97, 0.97)
  .add(shape(3, 0.1, 0.01).color(1, 0.6, 0.2)).out(o0)

shape(100, 0, 1.5).fold(5, accum(() => Math.sin(time * 0.5), 1)).color(0.4, 0.9, 1).out(o1)

howlround(o1, 1.02, 0.9, 0.2, 0.01, accum(0.01, 1)).out(o2)

osc(20, 0.05, 1).kaleid(4)
  .scroll(accum(() => 0.2 * Math.sin(time * 0.3), 1), accum(() => 0.2 * Math.cos(time * 0.2), 1)).out(o3)

render()
