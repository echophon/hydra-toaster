// crosstalk — the off-diagonal colour coupling of Crutchfield's eq. (5): r' = r + rg·g + rb·b, and so on.
//   <chain>.crosstalk(rg, rb, gr, gb, br, bg)    color    defaults 0 = identity; rg = g's share added to r
//   Without it each channel of a colour loop is its own loop: a red flash makes a red flower and nothing else.
//   o0 a camera loop fed a red flash, with crosstalk(0.1, −0.1, −0.1, 0.1, 0.1, −0.1): the antisymmetric set turns
//      the hue ≈ 10° a pass, so red leaks into blue, the petals go magenta and the centre white
//   o1 the same loop with no crosstalk: the channels never meet, so it stays red
//   o2 the same loop with only positive coupling (rg = gb = br = 0.1): light is added each pass and every colour
//      runs to white, leaving a coloured fringe
//   o3 a red dot leaving a fading trail (no space, just the matrix each frame): the hue turns as it fades, a rainbow
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
fps = 30   // one pass per video frame
const flash = () => shape(100, 0.1, 0.05).scroll(() => 0.2 * Math.sin(time * 0.3), () => 0.12 * Math.cos(time * 0.4)).color(0.25, 0, 0)
const loop = (o) => monitor(o, 0.003, 8).spin(0.698, 0.98).color(1.2, 1.2, 1.2).tube(1, 0.7, 1.2)

loop(o0).crosstalk(0.1, -0.1, -0.1, 0.1, 0.1, -0.1).add(flash()).vidicon(o0, 0, 0).out(o0)
loop(o1).add(flash()).vidicon(o1, 0, 0).out(o1)
loop(o2).crosstalk(0.1, 0, 0, 0.1, 0.1, 0).add(flash()).vidicon(o2, 0, 0).out(o2)

src(o3).crosstalk(0.1, -0.1, -0.1, 0.1, 0.1, -0.1).color(0.95, 0.95, 0.95)
  .add(shape(100, 0.06, 0.02).scroll(() => 0.3 * Math.sin(time * 0.5), () => 0.25 * Math.sin(time * 0.37)).color(0.5, 0, 0))
  .vidicon(o3, 0, 0).out(o3)

render()
