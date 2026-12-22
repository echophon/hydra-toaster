// halo modes — one argument at a time; o0–o2 all halate the dots in o3, each followed by .persist(…, 0.6)
// to average the per-frame tap jitter.
//   o0 radius 0.02 → 0.08: the dark moat and the ring around it widen together (thicker glass)
//   o1 amount 0 → 3: the ring's share of light, from none to brighter than a thin dot
//   o2 taps 4 (first 5 s, a coarse speckled ring) ↔ 32 (next 5 s, a smooth ring), no persist: the raw jitter
//   o3 the bare light all three read: sparse Whitney dots, no halo
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

whitney(90, tonic(1 / 480, 5, 0.7, 0.23), 0.42, 1, 0.006, 0, 4).out(o3)

src(o3).halo(o3, [0.02, 0.08].fast(0.16).smooth(), 1.5, 24).color(1, 0.85, 0.6).persist(o0, 0.6).out(o0)

src(o3).halo(o3, 0.04, [0, 3].fast(0.16).smooth()).color(0.5, 1, 0.6).persist(o1, 0.6).out(o1)

src(o3).halo(o3, 0.04, 1.5, [4, 32].fast(0.4)).color(0.6, 0.8, 1).out(o2)

render()
