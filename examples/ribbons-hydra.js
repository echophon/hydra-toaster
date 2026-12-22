// ribbons × Hydra.
//   o0 ribbons of a modulated noise, then kaleid(): coordinate functions act on the source
//   o1 one bit as a mask: .g() takes the "twos" bit of a palette-cycling ribbons, masking an osc
//   o2 the window key as a matte: ribbons only between .35 and .65, layered over a voronoi
//   o3 feedback: ribbons rings layered (by their window alpha) over src(o3), shrunk and faded
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

noise(2, 0.1).modulate(osc(5, 0.1), 0.1).ribbons(0, 1, 0, 0.3).kaleid(4).out(o0)

osc(40, 0.1, 1.5).mask(ramps().hv(0, 2).ribbons(0, 1, () => Math.floor(time * 4)).g()).out(o1)

voronoi(6, 0.3, 0.3).color(0.3, 0.3, 0.4)
  .layer(shape(100, 0, 1.5).ribbons(0.35, 0.65, () => Math.floor(time * 2), 0.2)).out(o2)

// layer(), not add(): ribbons codes every pixel; only its alpha marks the lo…hi window
src(o3).scale(0.98).color(0.9, 0.9, 0.9).brightness(-0.005)
  .layer(shape(100, 0.1, 0.3).ribbons(0.05, 1, () => Math.floor(time * 6))).out(o3)

render()
