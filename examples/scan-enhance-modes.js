// scanEnhance modes — o3 is the source (bars and a soft disc); one argument at a time.
//   o0 enhance sweeping 0 → 0.8 · o1 ring sweeping 0 → 4 · o2 blowout sweeping 0 → 0.6
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(6, 0.02).thresh(0.5, 0.1).mult(shape(4, 0.7, 0.01)).add(shape(100, 0.2, 0.3).color(0.8, 0.8, 0.8)).out(o3)

scanEnhance(o3, () => 0.4 + 0.4 * Math.sin(time * 0.5), 1).out(o0)
scanEnhance(o3, 0.1, () => 2 + 2 * Math.sin(time * 0.5)).out(o1)
scanEnhance(o3, 0.05, 1, 0, 0, () => 0.3 + 0.3 * Math.sin(time * 0.5), 0.04).out(o2)

render()
