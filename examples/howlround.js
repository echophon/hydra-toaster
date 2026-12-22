// howlround — line-to-line feedback inside one frame: each scan line adds a magnified, hue-turned,
// decayed copy of the line above it, so images fan out down the screen (frame feedback with src(o0)
// recurses frame to frame instead). Unrolled as a sum over the last taps lines (≤ 64):
//   howlround(tex, zoom, decay, inject, drift, shift, taps, lines)       src (reads an output)
//     zoom > 1 fans out, < 1 converges · decay per line · inject = input gain · drift = hue turn per line
//     shift = horizontal offset per line (patch hydraToaster.accum here) · lines = line pitch (1/lines of the frame)
//   o1 the source: a turning triangle and a small osc disc · o0 howlround of it
//   o2 frame AND line feedback: howlround reads its own output, plus the source
//   o3 converging (zoom < 1) with drift, the shift integrating with hydraToaster.accum
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(3, 0.2, 0.01).rotate(() => time * 0.3).color(1, 0.5, 0.2)
  .add(osc(30, 0.1, 1).mult(shape(100, 0.08, 0.01).scrollY(-0.35))).out(o1)

howlround(o1, 1.04, 0.9, 0.25, 0.01).out(o0)

howlround(o2, 1.01, 0.85, 0.12, 0.02).color(0.97, 0.97, 0.97).add(src(o1), 0.3).out(o2)

howlround(o1, 0.96, 0.93, 0.2, 0.03, hydraToaster.accum(0.02, 1)).out(o3)

render()
