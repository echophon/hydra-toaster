// colorize × Hydra — colour functions: they act on the chain's colour, so their place in the chain sets what is sliced.
//   o0 a grey feedback loop: a turning triangle whose echoes grow and fade each pass (monitor → .spin → .color)
//   o1 o0 → .colorize(): outside the loop the colorizer slices the echoes' fading luminance, so each age becomes a
//      flat colour band (inside the loop the colours would feed back and smear)
//   o2 oscillon (beam σ 6 px, gain 0.35) → .colorize(): the Lissajous beam's light is linear, densest where it
//      slows at the turning points and where lines cross, so those take the top levels and the line's flanks the low ones
//   o3 band() as a luma key: o0's bright echoes cut out in orange (layer uses band's alpha) over a blue voronoi
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(3, 0.25, 0.01).spin(() => time * 0.15).color(0.9, 0.9, 0.9)
  .add(monitor(o0, 0, 1).spin(0.03, 1.05).color(0.88, 0.88, 0.88))
  .vidicon(o0, 0, 0)
  .out(o0)

src(o0).colorize([
  [0.10, 0.02, 0.25, 0.05, 0.45],
  [0.25, 0.02, 0.85, 0.15, 0.35],
  [0.45, 0.02, 1.00, 0.55, 0.10],
  [0.70, 0.02, 1.00, 0.90, 0.40],
  [0.92, 0.02, 1.00, 1.00, 1.00],
], [0.02, 0, 0.06]).out(o1)

oscillon(3, 2, () => time * 0.1, 0.3, 0.8, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 256, 6, 1, 0.35).colorize().out(o2)

voronoi(6, 0.05, 0.3).color(0.15, 0.3, 0.8).layer(src(o0).band(0.3, 0.05, 1, 0.55, 0.15)).out(o3)

render()
