// diffuse — + D·∇²tex: the σ∇² (diffusion) term of the feedback equations, one 5-point Laplacian a pass.
//   <chain>.diffuse(tex, D)    color     0 ≤ D ≤ 0.25 stable; D < 0 sharpens (anti-diffusion)
//   o0 ink in water: a moving dot leaves a trail that diffuses outward (D = 0.25 per frame)
//   o1 the heat equation: a turning triangle held hot, its warmth spreading into a soft halo
//   o2 anti-diffusion (D = −0.1) bounded by .tube: noise sharpens into a fine maze
//   o3 diffusion in a camera loop (instead of .vidicon): smooth spirals
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
fps = 30
const k = hydraToaster.kick()

src(o0).diffuse(o0, 0.25).color(0.995, 0.995, 0.995)
  .add(shape(30, 0.03, 0.02).scroll(() => 0.3 * Math.sin(time), () => 0.2 * Math.cos(time * 1.3)).color(0.4, 0.8, 1)).out(o0)
src(o1).diffuse(o1, 0.25).color(0.995, 0.995, 0.995)
  .add(shape(3, 0.3, 0.01).rotate(() => time * 0.2).color(0.04, 0.025, 0.01)).out(o1)
src(o2).diffuse(o2, -0.1).tube(1, 0.8, 1.05).blend(noise(40, 0), k).out(o2)
monitor(o3, 0.002, 8).spin(0.698, 0.99).color(1.1, 1.1, 1.1).contrast(1.5).diffuse(o3, 0.2)
  .add(shape(100, 0.08, 0.05).scrollX(0.2).color(1, 0.6, 0.2)).out(o3)

render()
