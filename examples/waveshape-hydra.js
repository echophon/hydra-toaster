// waveshape × Hydra.
//   o0 inside modulateScale: trapezoid-shaped rings give zones of flat zoom with steep borders
//   o1 after noise + colorama: the antitrapezoid folds the colour field back on itself
//   o2 in feedback: an S-curve each pass pushes the loop to black and white
//   o3 before thresh: the curve moves where the threshold falls on a smooth source
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(40, 0.05, 1.2).modulateScale(shape(100, 0, 1.5).fold(3, () => -time * 0.1).waveshape(4, 5), 0.4).out(o0)

noise(2, 0.1).colorama(0.3).waveshape(5, 3).out(o1)

src(o2).rotate(0.01).scale(1.01).waveshape(0).blend(osc(12, 0.1, 1.2).rotate(() => time * 0.1), 0.2).out(o2)

shape(100, 0, 1.5).waveshape(7, () => Math.pow(5, Math.sin(time * 0.4))).fold(4).thresh(0.5).color(1, 0.5, 0.8).out(o3)

render()
