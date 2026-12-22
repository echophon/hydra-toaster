// remap × Hydra — built-in coordinate functions inside the coords chain, and remap in feedback.
//   o0 voronoi read through kaleid()ed, mirror-edged ramps: a kaleidoscope as a coordinate signal
//   o1 noise as absolute coordinates, mixed 30 %: a melt (unlike modulate, it pulls toward
//      positions rather than pushing by offsets)
//   o2 feedback: src(o2) remapped through scaled, rotated ramps zooms and turns each frame
//   o3 a polar wrap (10 spokes), then modulatePixelate()
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3).remap(ramps(0, 1, 0, 1).kaleid(5).scale(0.7)).out(o0)

osc(20, 0.1, 1).remap(noise(2, 0.1), () => 0.3 + 0.1 * Math.sin(time)).out(o1)

src(o2).color(0.93, 0.93, 0.93).brightness(-0.005).remap(gradient().scale(1.05).rotate(0.06))
  .add(shape(4, 0.15, 0.01).diff(shape(4, 0.12, 0.01)).color(1, 0.5, 0.2)).out(o2)

osc(2 * Math.PI * 10, 0.05, 1.2).rotate(Math.PI / 2).remap(gradient().scale(1, () => height / width, 1).polar())
  .modulatePixelate(noise(2, 0.1), 60).out(o3)

render()
