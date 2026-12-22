// circleMap — one step of the sine circle map θ' = θ + Ω − (K/2π)·sin 2πθ (mod 1), per channel.
//   <chain>.circleMap(K, omega)  color · <chain>.circleMapBy(cv, K0, K1, w0, w1)  combine
//   By: Ω = mix(w0, w1, cv.r), K = mix(K0, K1, cv.g); with gradient(0) as cv the screen is the (Ω, K) plane.
//   θ itself jumps by about Ω every step, which reads as noise. What you can see is the rotation number
//   ρ, the average advance per step: inside an Arnold tongue the phase locks and ρ is a flat rational
//   value (1/2, 1/3, 2/5…); between tongues it varies smoothly. This draws contours of ρ over the plane:
//   Ω 0.15 → 0.85 across (the ρ = 0 and 1 tongues at the edges are left out), K 0 (bottom) → 1.1 (top).
//   o0 the state (red θ, blue ρ) · o1 ρ as contour bands (shown): each tongue is a flat wedge
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { kick, step } = hydraToaster
const k = kick()
const s = step(8, 3)            // 8 steps a second, every frame for the first 3 s
// one output holds both: red = θ, blue = ρ (the wrapped step θ' − θ, averaged over steps by .persist,
// which decays only blue here). One pass computes θ' and the step from the same θ, so they always agree.
const th = () => src(o0).r()
const nxt = () => th().circleMapBy(gradient(0).scale(1, -1, 1), 0, 1.1, 0.15, 0.85)
src(o0).blend(nxt().color(1, 0, 0).add(nxt().sub(th()).circleMap(0, 1).color(0, 0, 0.02)).persist(o0, 0, 0, 0.98), s)
  .blend(gradient(0).g(), k).out(o0)
// contours of ρ: fract(8·ρ) via circleMap(0, 0). Where ρ changes with Ω the bands are dense; inside a
// tongue ρ is constant, so the tongue is one flat wedge of colour.
src(o0).b().color(8, 8, 8).circleMap(0, 0).color(1, 0.75, 0.4).out(o1)

render(o1)
