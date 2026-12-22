// grain — zero-mean white noise, standard deviation amount, new every pixel and every frame.
//   <chain>.grain(amount, seed, mono)      color     mono 1 = the same value in r, g, b
//   Crutchfield's video loop had a ≈ 1% noise floor. In a Hydra loop it matters: a deterministic
//   8-bit map can lock into exact cycles and a black screen stays black; grain breaks both.
//   o0 a loop with gain > 1 and nothing but grain as input: the noise is amplified until the screen settles
//      into the loop's lit state (a polygon cut by the turning bezel) · o1 the same loop without grain: black forever
//   o2 film grain on a Whitney figure (mono) · o3 colour grain on a gradient, amount pulsing
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
fps = 30

monitor(o0, 0.002, 8).spin(2.4, 1.05).color(1.03, 1.03, 1.03).tube(1, 0.8, 1).grain(0.02).vidicon(o0, 0, 0).out(o0)
monitor(o1, 0.002, 8).spin(2.4, 1.05).color(1.03, 1.03, 1.03).tube(1, 0.8, 1).vidicon(o1, 0, 0).out(o1)

whitney(720, () => time / 500, 0.45, 1, 0.003).grain(0.06, 0, 1).color(1, 0.85, 0.6).out(o2)

gradient(1).grain(() => 0.05 + 0.05 * Math.sin(time)).out(o3)

render()
