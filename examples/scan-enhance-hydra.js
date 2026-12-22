// scanEnhance × Hydra.
//   o0 the source · o1 enhance → lumaHue → lineScramble: a whole broken-composite chain
//   o2 inside feedback: linear peaking (enhance 0) re-applied every frame, so edges ring further to the right each pass
//      (keep (1 + ring)·(1 − blend) below 1, or the loop's ringing grows into noise)
//   o3 the enhanced picture as a modulation source for its own source
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

voronoi(4, 0.2, 0.4).mult(osc(8, 0.05, 1)).out(o0)

scanEnhance(o0, 0.3, 2.5).lumaHue(() => time * 0.05, 0.5).lineScramble(2, 0.02, 0, () => Math.floor(time * 6), 120).out(o1)

scanEnhance(o2, 0, 0.12, 0, 0, 0, 0.006).blend(src(o0), 0.2).out(o2)

src(o0).modulate(scanEnhance(o0, 0.6, 3), 0.05).out(o3)

render()
