// whitneyData modes — the three channels on their own, and what they show.
//   o0 r: the light (identical to whitney with the same arguments)
//   o1 g: index i/N — the figure's points ramp from dark (first, at the centre) to white (last, outside)
//   o2 b: phase fract(ratio·i) — near ratio = p/q only q values occur, so the q arms come out as q greys
//   o3 rgb all at once (how the data looks raw)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 2000, 6, 0.75, 0.23)   // slow: the raw phase channel (b) changes i× faster than the light
const D = () => whitneyData(720, r, 0.45, 1, 0.005, 0.5, 2)

D().r().out(o0)
// o1, o2 mask by the light already in o0 instead of evaluating the figure again
D().g().mult(src(o0).r().thresh(0.1, 0.05)).out(o1)
D().b().mult(src(o0).r().thresh(0.1, 0.05)).out(o2)
D().out(o3)

render()
