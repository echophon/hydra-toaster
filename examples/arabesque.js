// arabesque — the root action of John Whitney's Arabesque (1975, Larry Cuba programming).
//   arabesque(n, ratio, radius, span, mx, my, spot, glow, gain, expo, strobe, cx, cy)
//   n points on a circle; point i is pushed right by i·ratio of the field (span·radius wide)
//   and wraps at its edge. ratio = 1/q → q circles side by side. mx, my = polarity switch.
//   o0 drift · o1 polarity switch (x flips through a line) · o2 three-voice canon · o3 strobed
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

const r = tonic(1 / 360, 5, 0.75, 0.23)
arabesque(360, r).color(1, 0.75, 0.3).out(o0)

// "X is changed progressively to negative": the figure squeezes to a vertical line and reopens mirrored
arabesque(360, r, 0.3, 3, () => Math.cos(time * 0.3), 1).color(0.4, 0.9, 1).out(o1)

// Three voices on different centres, each slightly behind the last
const lag = 0.002
arabesque(240, r, 0.25, 3, 1, 1, 0.003, 0.5, 1.5, 0, 1, 0.5, 0.35).color(1, 0.2, 0.3)
  .add(arabesque(240, () => r() - lag, 0.25, 3, 1, 1, 0.003, 0.5, 1.5, 0, 1, 0.5, 0.5).color(0.3, 1, 0.3))
  .add(arabesque(240, () => r() - 2 * lag, 0.25, 3, 1, 1, 0.003, 0.5, 1.5, 0, 1, 0.5, 0.65).color(0.3, 0.4, 1))
  .out(o2)

// Strobed exposure: 6 flashes over a small span of ratio leave dotted motion paths
arabesque(180, () => time / 300, 0.3, 3, 1, 1, 0.003, 0, 1, 0.003, 6).color(0.8, 1, 0.6).out(o3)

render()
