// meshWarp modes — o3 is a test grid, o2 the displacement (noise in r and g).
//   o0 res stepping 1 → 16 (amount 0.3): from one tilted plane to a fine faceted mesh
//   o1 the stock-Hydra stepped version for comparison: src(o3).modulate(disp.pixelate(5, 5)) moves whole blocks
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(30, 0, 0).thresh(0.5, 0).add(osc(30, 0, 0).thresh(0.5, 0).rotate(Math.PI / 2)).color(0.5, 0.9, 1).out(o3)

const disp = () => noise(1.5, 0.1).color(1, 1, 0).add(solid(0, 0, 0))
disp().out(o2)
meshWarp(o3, o2, 0.3, [1, 2, 3, 4, 6, 8, 12, 16].fast(4 / 3)).out(o0)
src(o3).modulate(disp().sub(solid(0.5, 0.5)).pixelate(5, 5), 0.3).out(o1)

render()
