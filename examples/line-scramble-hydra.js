// lineScramble × Hydra — order matters, as for every coord function.
//   o0 kaleid → lineScramble: the scan lines stay horizontal on screen whatever kaleid did
//   o1 lineScramble → rotate: rotate() after it in the chain turns the scan lines themselves
//   o2 inside feedback: a fixed key and small depth make each line drift at its own speed
//   o3 lumaHue → lineScrambleColor → bits: a whole broken-decoder colour chain
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(20, 0.05, 1.2).kaleid(4).lineScramble(0, 0.4, 0, () => Math.floor(time * 4), 90).out(o0)

osc(20, 0.05, 1.2).lineScramble(2, 0.05, 0, () => Math.floor(time * 10), 60).rotate(() => time * 0.1).out(o1)

src(o2).lineScramble(0, 0.01, 0, 5, 80).color(0.985, 0.985, 0.985)
  .add(shape(3, 0.15, 0.01).rotate(() => time).color(0.3, 0.8, 1)).out(o2)

shape(100, 0, 1.5).fold(3).lumaHue(0, 1, 1, 1).lineScrambleColor(0, 1, 0, () => Math.floor(time * 8), 40).bits(1).out(o3)

render()
