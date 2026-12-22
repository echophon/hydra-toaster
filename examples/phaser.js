// phaser — a per-channel horizontal delay line in YIQ: Y, I and Q each run through their own delay,
// phase + disp·(the channel's own value), so luma and the two chroma axes come apart.
//   phaser(tex, yPhase, iPhase, qPhase, yDisp, iDisp, qDisp, flip)   in frame widths · flip 4 Y · 2 I · 1 Q inverts
//   o1 the source: flat-coloured shapes
//   o0 prismatic split: fixed phases only, luma a little right, chroma further (I and Q apart)
//   o2 content-dependent warping: the disps add a delay that grows with each channel's own value
//   o3 colour negative: all three inverted, chroma delayed, faded a little towards white
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(100, 0.3, 0.01).color(1, 0.35, 0.2)
  .add(shape(3, 0.45, 0.01).rotate(() => time * 0.04).color(0.2, 0.5, 1), 0.8).scrollX(() => 0.1 * Math.sin(time * 0.2)).out(o1)

phaser(o1, 0.01, 0.03, 0.05).out(o0)
phaser(o1, 0, 0.02, 0.02, 0.06, 0.05, 0.07).out(o2)
phaser(o1, 0, 0.015, 0.015, 0, 0, 0, 7).blend(solid(1, 1, 1), 0.4).out(o3)

render()
