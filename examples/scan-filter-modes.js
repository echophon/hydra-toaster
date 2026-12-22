// scanFilter modes — o0 is the source; the others filter it.
//   o1 edge 1 |HP| alone (dry 0), width sweeping 0.002 → 0.05: thin outlines → wide glows
//   o2 edge 0 bipolar HP alone (dry 0), lifted by brightness(0.5) to show both signs:
//      light = rising, dark = falling along the beam
//   o3 depth sweeping −1 → +2 with edge 0, dry 1: smear (low-pass) → original → sharpened
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(5, 0.3, 0.005).rotate(() => time * 0.15)
  .add(shape(100, 0.12, 0.005).scrollX(() => 0.3 * Math.sin(time * 0.4)).color(1, 0.5, 0.2))
  .add(osc(10, 0, 1).thresh(0.5, 0).mult(shape(4, 0.9, 0.01).diff(shape(4, 0.7, 0.01))).color(0.3, 0.6, 1))
  .out(o0)

scanFilter(o0, () => 0.026 + 0.024 * Math.sin(time * 0.5), 2, 1, 0).out(o1)

scanFilter(o0, 0.01, 1, 0, 0).brightness(0.5).out(o2)

scanFilter(o0, 0.02, () => 0.5 + 1.5 * Math.sin(time * 0.5), 0, 1).out(o3)

render()
