// bits × Hydra.
//   o0 after voronoi + kaleid, then colorama: a 3-bit palette that keeps cycling
//   o1 before pixelate: crushed values in coarse blocks, a low-colour digitizer look
//   o2 as a modulator: bit-reordered noise drives modulateRotate, so the displacement jumps in steps
//   o3 alu inside feedback: an osc XORed with its own zooming past → digital churn,
//      stepped 5 times a second (XOR can flip a pixel on every pass)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

voronoi(5, 0.2, 0.3).kaleid(4).bits(4, 3, 6).colorama(() => time * 0.01).out(o0)

osc(6, 0.05, 1.4).rotate(() => time * 0.05).bits(5).pixelate(40, 24).out(o1)

osc(40, 0.02, 1).modulateRotate(noise(1.5, 0.05).bits([0, 1, 2, 3, 4, 5].fast(2)), 1).out(o2)

src(o3).blend(osc(10, 0.02).alu(src(o3).scale(1.02).rotate(0.01), 4), hydraToaster.step(5)).out(o3)

render()
