// ribbons modes — on a radial ramp (8 bands = 8 rings), so each parameter's effect is direct.
//   o0 rot stepping 0…7 once a second: the 3-bit colour code shifts one band each step
//   o1 the lo…hi window narrowing and widening: 8 bands squeezed into the window, black outside
//      (alpha 0 there: the window key)
//   o2 soft sweeping 0 → 1: hard bands → each band blends into the next
//   o3 fold before ribbons, freq stepping 0.5 → 1 → 2 → 4: 8, 16, 32, 64 bands
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const disc = () => shape(100, 0, 1.5)

disc().ribbons(0, 1, [0, 1, 2, 3, 4, 5, 6, 7].fast(2)).out(o0)

const w = () => 0.25 + 0.2 * Math.sin(time * 0.6)
disc().ribbons(() => 0.5 - w(), () => 0.5 + w()).out(o1)

disc().ribbons(0, 1, 0, () => 0.5 + 0.5 * Math.sin(time * 0.7)).out(o2)

disc().fold([0.5, 1, 2, 4]).ribbons().out(o3)

render()
