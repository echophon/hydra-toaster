// ramps modes — the generator's switches. Displayed as raw rgb (r = H, g = V, b = angled).
//   o0 edge 0 wrap · o1 edge 1 mirror · o2 edge 2 blank: each zoomed out to half size
//      (.scale(0.5) shows −0.5…1.5) and slowly turning, so the region past the frame shows
//   o3 mirror 0 → 1 → 2 every 2 s, curve breathing 0.4…2.4, angle turning a full circle in 12 s
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const zoomedOut = (edge) => ramps(0, 1, 45, edge).scale(0.5).rotate(() => time * 0.05)

zoomedOut(0).out(o0) // sawtooth: hard seams where each ramp restarts
zoomedOut(1).out(o1) // triangle: the frame reflects, seamless
zoomedOut(2).out(o2) // black outside the original frame

ramps([0, 1, 2], () => 1.4 + Math.sin(time * 0.7), () => time * 30).out(o3)

render()
