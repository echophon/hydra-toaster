// monitor × Hydra — Crutchfield's variations, each one a built-in inside the loop.
//   o0 a mirror (variation 2): the camera sees the screen blended with its own left–right reflection
//      (scale(1, −1, 1); kaleid() folds about the top-left corner, so it would miss a centred loop) · o1 magnets: .modulate(osc) bends the optics (variation 3)
//   o2 colour: .colorama() each pass turns hue, so the regress cycles colour with depth
//   o3 two camera–monitor pairs: o3 films o2's screen and feeds back into itself
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
fps = 30
const seed = () => shape(3, 0.06, 0.01).rotate(() => time).scroll(() => 0.15 * Math.sin(time * 0.4), 0).color(1, 0.6, 0.2)

const cam = () => monitor(o0, 0.002, 8).spin(0.4, 0.99)
cam().blend(cam().scale(1, -1, 1), 0.5).color(1.1, 1.1, 1.1).contrast(1.5).add(seed()).vidicon(o0, 0, 0).out(o0)

monitor(o1, 0.0015, 8).spin(0.5, 0.97).modulate(osc(3, 0.1), 0.02).color(0.93, 0.93, 0.93).add(seed()).vidicon(o1, 0, 0).out(o1)

monitor(o2, 0.001, 4).spin(0.2, 0.9).colorama(0.03).color(0.97, 0.97, 0.97).add(seed()).vidicon(o2, 0, 0).out(o2)

monitor(o2, 0.001, 4).spin(-0.3, 0.7).add(monitor(o3, 0.002, 8).spin(0.6, 0.95).color(0.5, 0.5, 0.5)).vidicon(o3, 0, 0).out(o3)

render()
