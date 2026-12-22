// logistic — one step of the logistic map x' = r·x·(1 − x) per channel; a feedback loop iterates it.
//   <chain>.logistic(r)  color · <chain>.logisticBy(cv, r0, r1)  combine, r = mix(r0, r1, cv.r) per pixel
//   Every pixel runs its own map. Two things make that watchable:
//     • coupling: src(o).diffuse(o, D).logistic(r) averages each pixel with its neighbours before the
//       map (a coupled map lattice). Uncoupled chaos is per-pixel noise; coupled, it forms structures.
//     • pace: hydraToaster.step gates the update (5 steps a second here), and the map runs twice per
//       step (f∘f), so period-2 regions hold still instead of flipping every step.
//   o0 r 3.3 (left) → 3.65 (right): smooth on the left, eddies and filaments toward the edge of chaos
//   o1 r = 3.55 everywhere: domains of the 4-cycle with nested contour lines
//   o2 the same lattice with r set per pixel by a slow osc: the pattern follows the r field
//   o3 logistic as a one-pass look on an image (r = 4 folds the tones: 0.5 → 1, 0 and 1 → 0)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { kick, step } = hydraToaster
const k = kick()                // seed: 1 for the first 0.1 s
const s = step(5)                // clock: 5 steps a second, so nothing flashes; structure grows over ~10 s
const seed = () => noise(1.5, 0).color(0.4, 0.4, 0.4).add(solid(0.5, 0.5, 0.5))   // smooth, 0.1 … 0.9

src(o0)
  .blend(src(o0).diffuse(o0, 0.12).logisticBy(gradient(0).r(), 3.3, 3.65).logisticBy(gradient(0).r(), 3.3, 3.65), s)
  .blend(seed(), k)
  .out(o0)

src(o1)
  .blend(src(o1).diffuse(o1, 0.12).logistic(3.55).logistic(3.55), s)
  .blend(seed(), k)
  .out(o1)

src(o2)
  .blend(src(o2).diffuse(o2, 0.12).logisticBy(osc(2, 0.02), 3.3, 3.62).logisticBy(osc(2, 0.02), 3.3, 3.62), s)
  .blend(seed(), k)
  .out(o2)

osc(6, 0.05, 1.2).logistic(4).out(o3)

render()
