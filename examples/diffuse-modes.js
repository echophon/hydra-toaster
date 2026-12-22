// diffuse modes — one argument at a time, on a looping trail.
//   o0 D = 0.05 · o1 D = 0.25 (the stable maximum) · o2 D = −0.05 bounded by the clamp · o3 D sweeping −0.1 → 0.25
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const dot = () => shape(4, 0.06, 0.01).rotate(() => time).scrollX(() => 0.3 * Math.sin(time * 0.7)).color(1, 0.8, 0.4)
const loop = (o, D) => src(o).diffuse(o, D).color(0.99, 0.99, 0.99).add(dot()).out(o)

loop(o0, 0.05)
loop(o1, 0.25)
loop(o2, -0.05)
loop(o3, () => 0.075 + 0.175 * Math.sin(time * 0.4))

render()
