// fold × Hydra — .fold after, before and inside built-in functions.
//   o0 after modulateRotate: folding a warped osc turns its gradients into contour bands
//   o1 before thresh + diff: folded squares hard-keyed, XORed with an osc
//   o2 inside modulateScale: folded hv rings as the zoom field of an osc
//   o3 voronoi folded, then kaleid + colorama
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(10, 0.1, 1).modulateRotate(noise(2, 0.1), 0.6).fold(2, () => time * 0.05).out(o0)

shape(4, 0.6, 0.6).repeat(3, 2).fold(4, () => time * 0.1).thresh(0.5, 0.05).diff(osc(30, 0.02, 1)).out(o1)

osc(40, 0.05, 1.2).modulateScale(ramps().hv(0, 2).fold(3, () => -time * 0.1), 0.5).out(o2)

voronoi(4, 0.3, 0.2).fold(3, () => time * 0.05).kaleid(5).colorama(() => time * 0.01).out(o3)

render()
