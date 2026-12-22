// diffuse × Hydra.
//   o0 .diffuse reads any output: o1's figure, softened by diffuse(o1), feeds o0's diffusing loop (a cloud of its past)
//   o1 a Whitney figure, the source for o0
//   o2 diffuse + .modulate(noise) in feedback: advection–diffusion, smoke-like
//   o3 a Turing-like pattern: anti-diffusion of a blurred copy (difference of Gaussians) + tube
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const k = hydraToaster.kick()

src(o0).diffuse(o0, 0.25).color(0.97, 0.97, 0.97)
  .add(src(o1).diffuse(o1, 0.25).color(0.03, 0.03, 0.03)).out(o0)
whitney(360, () => 0.23 + time / 1200, 0.45, 1, 0.004, 1, 2).color(1, 0.7, 0.4).out(o1)
src(o2).modulate(noise(3, 0.1), 0.004).diffuse(o2, 0.2).color(0.99, 0.99, 0.99)
  .add(osc(20, 0.1, 1).mask(shape(100, 0.05, 0.02)).color(0.6, 0.6, 0.6)).out(o2)
src(o3).vidicon(o3, 0.5, 0, 2).diffuse(o3, -0.2).tube(1, 0.8, 1.2).blend(noise(30, 0), k).out(o3)

render()
