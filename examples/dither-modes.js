// dither modes — one argument at a time on a horizontal grey ramp (o0–o2) and a colour ramp set (o3).
//   o0 levels stepping 2 → 3 → 4 → 8, 3 s each (mode 0, size 4)
//   o1 size stepping 1 → 2 → 4 → 8 pixels, 3 s each (levels 2)
//   o2 mode stepping 0 (4×4) → 1 (8×8) → 2 (2×2), 3 s each (levels 2, size 4)
//   o3 ramps() (r = H, g = V, b = 45°) at levels 2: the eight colour corners, dithered between
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

ramps().r().dither([2, 3, 4, 8].fast(2 / 3), 4, 0).out(o0)

ramps().r().dither(2, [1, 2, 4, 8].fast(2 / 3), 0).out(o1)

ramps().r().dither(2, 4, [0, 1, 2].fast(2 / 3)).out(o2)

ramps().dither(2, 3, 0).out(o3)

render()
