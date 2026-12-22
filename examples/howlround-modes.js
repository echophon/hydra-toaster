// howlround modes — o3 is the source (a turning square outline and a dot); one argument at a time.
//   o0 zoom sweeping 0.9 → 1.1: converge ↔ fan out · o1 decay sweeping 0.7 → 0.97 (inject compensates)
//   o2 drift sweeping −0.05 → 0.05 turns per line: the fan's hue spirals
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(4, 0.25, 0.01).sub(shape(4, 0.22, 0.01)).rotate(() => time * 0.2).add(shape(100, 0.03, 0.01).scrollX(0.2)).out(o3)

howlround(o3, () => 1 + 0.1 * Math.sin(time * 0.4), 0.9, 0.2).out(o0)
const D = () => 0.835 + 0.135 * Math.sin(time * 0.4)
howlround(o3, 1.03, D, () => 1.2 * (1 - D())).out(o1)
howlround(o3, 1.03, 0.92, 0.2, () => 0.05 * Math.sin(time * 0.4)).out(o2)

render()
