// scanFilter × Hydra.
//   o0 the source: a modulated osc and shapes
//   o1 feedback: scanFilter reads its own output, so the smear accumulates frame after frame
//   o2 kaleid() before scanFilter: the filter's "left" direction is turned with each wedge
//   o3 the edge signal into fold() + colorama(): the contours of the edges
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(12, 0.05, 1.2).thresh(0.5, 0.02).mult(shape(100, 0.7, 0.01))
  .add(shape(3, 0.2, 0.01).rotate(() => time * 0.3).color(1, 0.6, 0.2))
  .out(o0)

scanFilter(o1, 0.03, -1, 0).color(0.97, 0.97, 0.97).add(src(o0).color(0.3, 0.3, 0.3)).out(o1)

scanFilter(o0, 0.006, 3, 1, 0).kaleid(5).color(0.5, 0.9, 1).out(o2)

scanFilter(o0, 0.03, 1, 0, 1).fold(2, () => time * 0.1).colorama(() => time * 0.01).out(o3)

render()
