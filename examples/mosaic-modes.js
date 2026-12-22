// mosaic modes — o0 taps cycling 1 → 2 → 4 → 8 every 2 s (1 = point sampling, like pixelate)
//   o1 square tiles sweeping in size · o2 non-square tiles: 64 × 6 (stripes) ↔ 6 × 36 (columns)
//   o3 the source
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// fine-detailed source in o3 (shown bottom-right)
voronoi(30, 0.5, 0.2).add(osc(60, 0.05, 1.3).rotate(0.4), 0.5).modulate(noise(2, 0.1), 0.1).out(o3)

mosaic(o3, 24, 14, [1, 2, 4, 8]).out(o0)
mosaic(o3, () => 36 + 28 * Math.sin(time * 0.6), () => 20.25 + 15.75 * Math.sin(time * 0.6), 4).out(o1)
mosaic(o3, [64, 6].fast(2 / 3), [6, 36].fast(2 / 3), 6).out(o2)

render()
