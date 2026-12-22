// wipePattern × Hydra — the pattern is an ordinary chain, so everything a switcher's pattern
// modulator did (Grass Valley DD10: modulation, Lock, MIX, NAM) is a built-in on it.
//   o0 a heart with a rippled edge: modulateScrollX by a still osc ("Lock": the ripples stay put)
//   o1 pattern NAM: .nam keeps the brighter of a box and a circle, so the wipe is their intersection
//   o2 .mirror on a corner sweep: two sweeps from the top corners (saloon doors)
//   o3 a fan torn by noise, as a 16-level Toaster soft wipe
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const A = () => osc(20, 0.1, 1.2)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const t = [0, 1].fast(0.5).smooth(0.8)

A().layer(B().matte(wipePattern(12).modulateScrollX(osc(30, 0, 0), 0.03), t, 0.01)).out(o0)
A().layer(B().matte(wipePattern(1).nam(wipePattern(3)), t, 0.01)).out(o1)
A().layer(B().matte(wipePattern(16, 0, 1, 0, 0).mirror(0.5, 0.5, 1, 0), t, 0.01)).out(o2)
A().layer(B().matte(wipePattern(17, 0, 1, 0.5, 0).modulate(noise(3, 0.2), 0.08), t, 0.12, 0, 16)).out(o3)

render()
