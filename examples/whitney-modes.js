// whitney modes — one argument (or group) at a time; all four ease through 1/4 the same way.
//   o0 n stepping 90 → 180 → 360 → 720 (6 s each): more points on the same rings, so the arms fill in
//   o1 spot and glow: σ 0.002 → 0.008 with the glow (3σ halo) rising 0 → 1 alongside
//   o2 gain 0.4 → 4: the film curve 1 − e^(−gain·light) from faint grey dots to burnt-out white cores
//   o3 open shutter: expo 0.002 of ratio with strobe stepping 1 → 2 → 4 (6 s each): a dot becomes a dashed streak
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

const r = tonic(1 / 1500, 6, 0.75, 0.23)      // slow: o0 reaches 720 points, and a point's speed grows with its index

whitney([90, 180, 360, 720].fast(1 / 3), r, 0.45, 1, 0.003).color(0.6, 0.9, 1).out(o0)
whitney(360, r, 0.45, 1, [0.002, 0.008].fast(0.16).smooth(), [0, 1].fast(0.16).smooth()).color(1, 0.75, 0.4).out(o1)
whitney(360, r, 0.45, 1, 0.004, 0.5, [0.4, 4].fast(0.16).smooth()).color(0.6, 1, 0.6).out(o2)
whitney(240, r, 0.45, 1, 0.003, 0, 1.5, 0.002, [1, 2, 4].fast(1 / 3)).color(1, 0.6, 0.9).out(o3)

render()
