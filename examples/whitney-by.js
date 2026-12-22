// whitneyBy — whitney with a per-pixel ratio: ratio + depth·cv.r, where cv is any chain.
//   whitneyBy(cv, n, ratio, depth, radius, td, spot, glow, gain, expo, strobe, cx, cy)       src
//   Each region of the screen shows the figure at its own moment of the cycle: a canon laid out
//   in space, at whitney's cost (one figure, not K copies). Float arguments can't take a chain
//   (Hydra fails silently), so this is the per-pixel twin.
//   o0 a slow noise field bends the resonance · o1 a canon in three bands, each lag behind the last
//   o2 a radial cv: rings run ahead of the centre, so the spokes curl · o3 an osc wave sweeping the phase
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 480, 6, 0.75, 0.23)

// 1000 points: the outermost move 1000× the base rate, so this figure gets a slower driver
whitneyBy(noise(1.5, 0.02), 1000, tonic(1 / 1600, 6, 0.75, 0.23), 0.004, 0.48, 1, 0.002).color(0.6, 0.9, 1).out(o0)

whitneyBy(gradient().g().posterize(3, 1), 360, r, 0.0018, 0.45, 1, 0.003).color(1, 0.7, 0.3).out(o1)

whitneyBy(shape(100, 0, 1.5), 360, () => time / 500, 0.003, 0.45, 1, 0.003).color(0.5, 1, 0.6).out(o2)

whitneyBy(osc(3, 0.05).rotate(0.5), 720, r, 0.002, 0.46, 1, 0.0025).color(1, 0.5, 0.9).out(o3)

render()
