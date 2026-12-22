// scanBeam — forward-mapped Scanimate raster, one source through three beam settings.
//   scanBeam(tex, lines, size, amp, kx, bx, ky, beam, gain)
//   o0 source · o1 sliver (size→0 collapses to a hot line) · o2 bend · o3 fold (light adds)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Lightbox artwork: scanBeam only reads luminance
shape(4, 0.3, 0.01).repeat(3, 2)
  .add(shape(40, 0.22, 0.02).scrollX(() => 0.3 * Math.sin(time * 0.7)))
  .out(o0)

// Sliver: raster size breathes 0.02 → 0.92; lines pile up and glow as it shrinks
scanBeam(o0, 120, () => 0.47 - 0.45 * Math.cos(time * 0.6), 0, 1.5, 0, 1, 1, 1)
  .out(o1)

// Bend: amp × kx bends each line along x; bx × ky swings lines sideways down the raster
scanBeam(o0, 120, 0.8, () => 0.08 * Math.sin(time * 0.5), 2, 0.06, 1.5, 1, 1)
  .color(1, 0.8, 0.4)
  .out(o2)

// Fold: amp far larger than the line spacing, so lines cross and their light adds up
scanBeam(o0, 90, 0.55, 0.22, 1, 0, 1, 1.2, 0.6)
  .color(0.4, 0.9, 1)
  .out(o3)

render()
