// logistic modes — coupled lattices (f∘f per step), one parameter at a time.
//   o0 r = 3.2: period 2 → under f∘f a still, smooth field (the 2-cycle's phases as light and dark)
//   o1 r = 3.5: period 4 → domains bounded by thin walls
//   o2 r = 3.6: just past the onset of chaos → slowly churning eddies
//   o3 coupling D sweeping 0.02 → 0.24 at r = 3.58: weak coupling breaks into small cells, strong merges them
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { kick, step } = hydraToaster
const k = kick()                // seed: 1 for the first 0.1 s
const s = step(5)                // clock: 5 steps a second, so nothing flashes; structure grows over ~10 s
const seed = () => noise(1.5, 0).color(0.4, 0.4, 0.4).add(solid(0.5, 0.5, 0.5))   // smooth, 0.1 … 0.9
const lat = (o, r, D = 0.12) => src(o).blend(src(o).diffuse(o, D).logistic(r).logistic(r), s).blend(seed(), k).out(o)

lat(o0, 3.2)
lat(o1, 3.5)
lat(o2, 3.6)
lat(o3, 3.58, () => 0.13 + 0.11 * Math.sin(time * 0.15))

render()
