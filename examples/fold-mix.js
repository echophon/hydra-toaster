// foldMix — a rectifier → mixer cascade: A is rectified, B is mixed in, rectified again, and so on,
// so every fold boundary moves with the B picture (foldChain moves them all at once).
//   <chain>.foldMix(B, stages, mode, centre)   mode 0 avg · 1 add · 2 sub · centre = the rectifier's zero
//   (the hardware's centre, 0.5 or 0, is unknown: 0.5 is the default)
//   o0 a radial ramp with slow osc stripes mixed in (avg): the rings bend along the stripes
//   o1 a radial ramp minus slow noise (sub): rings melt into contour lines of the noise
//   o2 a horizontal ramp with a turning square added (add): the bars break and re-fold inside it
//   o3 a colour osc with a radial ramp averaged in, per channel: colour contours bent into a lens
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(100, 0, 1.5).foldMix(osc(4, 0.02).rotate(0.6), 4, 0).color(1, 0.7, 0.3).out(o0)

shape(100, 0, 1.5).foldMix(noise(1.5, 0.03), 3, 2).color(0.4, 1, 0.6).out(o1)

ramps().r().foldMix(shape(4, 0.5, 0.3).rotate(() => time * 0.05).color(0.5, 0.5, 0.5), 3, 1).color(0.4, 0.7, 1).out(o2)

osc(6, 0.02, 1.2).foldMix(shape(100, 0, 1.5), 3, 0).out(o3)

render()
