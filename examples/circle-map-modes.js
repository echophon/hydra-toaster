// circleMap modes — the devil's staircase: ρ(Ω) drawn as a curve (columnHist of the rotation number).
//   Each column runs Ω from 0.15 (left) to 0.85 (right) at one K (the ρ = 0 and 1 tongues are left out).
//   K sweeps slowly 0.1 → 1 → 0.1 (30 s each way): at small K the curve is the diagonal ρ = Ω; as K grows,
//   flat steps (mode locking, ρ = p/q) widen at every rational Ω, until at K = 1 they fill the line.
//   o0 the state (red θ, blue ρ) · o1 ρ per pixel · o3 the curve (shown)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { kick, step } = hydraToaster
const k = kick()
const s = step(8, 3)            // 8 steps a second, every frame for the first 3 s
const K = () => 0.55 - 0.45 * Math.cos(time * Math.PI / 30)
// one output holds both: red = θ, blue = ρ (the wrapped step θ' − θ, averaged over steps by .persist,
// which decays only blue here). One pass computes θ' and the step from the same θ, so they always agree.
const th = () => src(o0).r()
const nxt = () => th().circleMapBy(gradient(0).r(), K, K, 0.15, 0.85)
src(o0).blend(nxt().color(1, 0, 0).add(nxt().sub(th()).circleMap(0, 1).color(0, 0, 0.02)).persist(o0, 0, 0, 0.98), s)
  .blend(gradient(0).g(), k).out(o0)
src(o0).b().out(o1)
columnHist(o1, 64, 0.006, 12).color(0.5, 0.8, 1).out(o3)

render(o3)
