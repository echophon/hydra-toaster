// vidicon modes — one knob at a time on the same moving dot.
//   o0 lag 0.5 → 0.98 (leak 0) · o1 leak 0 → 0.9 (lag 0, σ 0.005) · o2 sigma 0.001 → 0.02 (leak 0.85)
//   o3 dither 0 (left half: the trail stalls as a grey haze) vs 1 (right half: fades to black)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
fps = 30
const dot = () => shape(100, 0.04, 0.01).scroll(() => 0.3 * Math.sin(time * 0.8), () => 0.2 * Math.sin(time * 1.3)).color(1, 0.8, 0.4)

dot().vidicon(o0, () => 0.74 + 0.24 * Math.sin(time * 0.3), 0).out(o0)
dot().vidicon(o1, 0, () => 0.45 + 0.45 * Math.sin(time * 0.3), 0.005).out(o1)
dot().vidicon(o2, 0, 0.85, () => 0.0105 + 0.0095 * Math.sin(time * 0.3)).out(o2)
dot().vidicon(o3, 0.97, 0, 0.002, [0, 1].fast(0.5)).out(o3)

render()
