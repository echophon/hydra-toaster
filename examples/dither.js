// dither — ordered (Bayer) dither: each channel is quantised to `levels` levels, with the rounding
// threshold taken from a Bayer matrix tiled in screen pixels, so smooth tones become fixed crosshatch.
//   <chain>.dither(levels, size, mode)   size = matrix cell in pixels · mode 0 4×4 · 1 8×8 · 2 2×2
//   o0 a radial ramp in one bit (levels 2): black and white only, the tones are pattern density
//   o1 a colour osc at levels 2: eight colours (each channel one bit), slowly scrolling
//   o2 colour noise at 3 levels with the 8×8 matrix: 27 colours, smoother patterns
//   o3 after pixelate(): big pixels, each dithered as one cell (size matches the block)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(100, 0, 1.5).dither(2, 3).out(o0)

osc(6, 0.02, 1.2).rotate(0.4).dither(2, 3).out(o1)

noise(2, 0.05).color(1, 0.7, 0.4).dither(3, 3, 1).out(o2)

osc(8, 0.02, 1.4).modulate(noise(2, 0.05), 0.3).pixelate(() => width / 8, () => height / 8).dither(2, 8, 0).out(o3)

render()
