// grain modes — on mid-grey, one argument at a time.
//   o0 amount 0 → 0.15 · o1 mono 0 (colour) vs 1 (luma), switching every 2 s · o2 seed: a fixed seed per
//   output, so two grains differ (left − right shown, ×4) · o3 amount 0.01 (Crutchfield's floor), magnified ×10 about grey
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

solid(0.5, 0.5, 0.5).grain(() => 0.075 + 0.075 * Math.sin(time * 0.6)).out(o0)
solid(0.5, 0.5, 0.5).grain(0.08, 0, [0, 1]).out(o1)
solid(0.5, 0.5, 0.5).grain(0.05, 1).diff(solid(0.5, 0.5, 0.5).grain(0.05, 2)).color(4, 4, 4).out(o2)
solid(0.5, 0.5, 0.5).grain(0.01).contrast(10).out(o3)

render()
