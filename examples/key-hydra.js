// key × Hydra — the key's output vec4(k) is a mask (luma) and a matte (alpha) for built-ins.
//   o0 mask(): an osc shows only where noise is above the threshold
//   o1 layer(): a keyed osc composited over a gradient by the key's alpha
//   o2 an outline key, warped by modulate(), XORed with an osc via diff()
//   o3 feedback: a keyed ring outline zooms and turns through src(o3)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(30, 0.1, 1).mask(noise(3, 0.1).key(0.3, 10)).out(o0)

gradient(1).color(0.3, 0.4, 0.8).layer(osc(10, 0.1, 2).mask(voronoi(5, 0.3).key(0.4, 16))).out(o1)

shape(4, 0.5, 0.2).key(0.5, 4, 1).modulate(noise(3, 0.1), 0.1).diff(osc(5, 0.1, 1)).out(o2)

src(o3).scale(1.02).rotate(0.01).color(0.96, 0.96, 0.96)
  .add(shape(100, 0, 1.2).key(0.15, 40, 1).color(0.3, 1, 0.6)).out(o3)

render()
