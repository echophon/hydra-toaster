// resetOsc × Hydra.
//   o0 the sync image: a thresholded osc and noise, made with built-ins
//   o1 resetOsc → modulateScrollY() + colorama(): restarted stripes, wavering down the frame
//   o2 resetOsc reading its own output (o2): each frame's stripes reset the next frame's,
//      stepped 4 times a second (ungated, the stripes flip on every frame)
//   o3 resetOsc diff()'d with its sync and layered over a voronoi by a key
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(4, 0.05, 0).rotate(0.3).add(noise(3, 0.1), 0.5).thresh(0.6, 0).out(o0)

resetOsc(o0, 18, 0.5, 48, 1).modulateScrollY(osc(3, 0.1), 0.05).colorama(() => time * 0.02).out(o1)

src(o2).blend(resetOsc(o2, () => 6 + 3 * Math.sin(time * 0.2), 0.5, 32, 2).add(src(o0).color(0.2, 0.2, 0.2)), hydraToaster.step(4)).out(o2)

voronoi(5, 0.2, 0.3).color(0.3, 0.2, 0.4)
  .layer(resetOsc(o0, 10, 0.5, 48, 3).diff(src(o0)).color(1, 0.7, 0.3).mask(resetOsc(o0, 10, 0.5, 48, 3).diff(src(o0)).key(0.5, 8)))
  .out(o3)

render()
