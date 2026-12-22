// slats modes — o0 the mode cycling 0 → 3 every 4 s (n 3) · o1 n stepping 1 → 12 (squeeze)
//   o2 dir flipping every 4 s (push, n 4) · o3 the source picture
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// the moving picture lives in o3 (shown bottom-right): sampler inputs read an output
osc(20, 0.1, 1.2).add(shape(3, 0.3, 0.01).rotate(() => time * 0.3).color(1, 1, 1, 0), 0.6).out(o3)
const B = () => voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3)
const t = [0, 1].smooth(0.8).offset(0.4)   // at 0 whenever the pattern changes

slats(o3, B(), t, 3, 0, [0, 1, 2, 3].fast(0.5)).out(o0)
slats(o3, B(), 0.5, () => 1 + Math.floor(time) % 12, 0, 0).out(o1)
slats(o3, B(), t, 4, [0, 1].fast(0.5), 1).out(o2)

render()
