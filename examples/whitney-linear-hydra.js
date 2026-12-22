// Whitney linear light × Hydra — linear sources add like light, so built-in compositing stays physical.
//   o0 a figure and its .spin()-mirrored copy summed in linear light, then .phosphor(): crossings glow, no clip
//   o1 linear light .mult() by an osc: the osc colours the light before one display curve
//   o2 linear light .diff() a delayed voice (gain 0 both): only what moved between them shows
//   o3 linear arabesque .modulate()d by noise, then .phosphor(): a shimmering bloom
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 600, 6, 0.75, 0.23)

whitney(360, r, 0.45, 1, 0.004, 0.5, 0).color(1, 0.7, 0.3)
  .add(whitney(360, r, 0.45, 1, 0.004, 0.5, 0).spin(Math.PI).scale(1, -1, 1).color(0.3, 0.6, 1)).phosphor(1.5, 1, 1, 1).out(o0)
whitney(720, r, 0.45, 1, 0.003, 0.5, 0).mult(osc(3, 0.02, 1.4)).phosphor(2, 1, 1, 1).out(o1)
whitney(360, r, 0.45, 1, 0.004, 0.5, -2).diff(whitney(360, () => r() - 0.001, 0.45, 1, 0.004, 0.5, -2)).color(1, 0.9, 0.6).out(o2)
arabesque(360, r, 0.3, 3, 1, 1, 0.004, 0.5, 0).modulate(noise(2, 0.05), 0.01).color(0.8, 0.5, 1).phosphor(1.2, 1, 1, 1).out(o3)

render()
