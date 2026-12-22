// hv / logic × Hydra.
//   o0 coordinate functions before hv: rotate() + modulate() reshape the square itself
//   o1 hv as a modulateRotate() field: an osc twists more toward the edges
//   o2 logic XOR between a built-in shape() and a thresholded noise
//   o3 kaleid() before hv, then colorama()
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

gradient().rotate(() => time * 0.1).modulate(noise(2, 0.1), 0.1).hv(2).fold(4).color(0.4, 0.8, 1).out(o0)

osc(30, 0.05, 1).modulateRotate(ramps().hv(0, 2), () => 2 * Math.sin(time * 0.3)).out(o1)

shape(6, 0.5, 0.01).logic(noise(4, 0.2).thresh(0.5, 0.05), 3).color(0.9, 0.5, 1).out(o2)

ramps().kaleid(4).hv(3).fold(2, () => time * 0.1).colorama(() => time * 0.01).out(o3)

render()
