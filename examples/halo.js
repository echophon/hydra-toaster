// halo — CRT halation: light trapped in the faceplate glass comes back as a ring, with a dark moat.
//   <chain>.halo(tex, radius, amount, taps)
//   radius = inner edge of the ring (≈ 1.79 × glass thickness) · amount = share of light in the halo
//   taps ≤ 32, jittered every frame: grainy on its own, smooth after .persist()
//   o0 bare dots · o1 halo, one frame · o2 halo then .persist (the phosphor averages the grain) · o3 thicker glass (wider moat)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

// Sparse bright dots on black: where halation is easiest to see
whitney(90, tonic(1 / 480, 5, 0.7, 0.23), 0.42, 1, 0.006, 0, 4).out(o0)

src(o0).halo(o0, 0.035, 1.5).out(o1)

src(o0).halo(o0, 0.035, 1.5).persist(o2, 0.6).color(1, 0.85, 0.6).out(o2)

// Thicker glass: a wider moat and a broader, fainter ring (green P1-style tint)
src(o0).halo(o0, 0.08, 3, 24).color(0.4, 1, 0.5).persist(o3, 0.6).out(o3)

render()
