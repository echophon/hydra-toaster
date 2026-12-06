// mosaic — tile-averaged mosaic (the Toaster's "average of all the colors").
//   mosaic(tex, nx, ny, taps)   each tile = the mean of taps × taps samples (taps ≤ 8)
//   o0 mosaic 32 × 18, taps 4 · o1 built-in pixelate(32, 18) for comparison (one sample per tile:
//   it flickers and aliases on fine detail) · o2 tiles growing and shrinking · o3 the source
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.2.0/hydra-toaster.js')

// fine-detailed source in o3 (shown bottom-right)
voronoi(30, 0.5, 0.2).add(osc(60, 0.05, 1.3).rotate(0.4), 0.5).modulate(noise(2, 0.1), 0.1).out(o3)

mosaic(o3, 32, 18, 4).out(o0)
src(o3).pixelate(32, 18).out(o1)
mosaic(o3, () => 6 + 40 * (1 - Math.abs(1 - 2 * ((time / 6) % 1))), () => 4 + 22 * (1 - Math.abs(1 - 2 * ((time / 6) % 1))), 6).out(o2)

render()
