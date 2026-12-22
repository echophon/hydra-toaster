// procBy modes — one control at a time on the same colour osc, with a soft moving square as the CV.
//   o0 contrast depth (−2 → 2) · o1 bright depth · o2 hue depth (turns) · o3 sat depth
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const pic = () => osc(12, 0.05, 1.2).rotate(0.4)
const cv = () => shape(4, 0.4, 0.4).rotate(() => time * 0.2)

pic().procBy(cv(), () => 2 * Math.sin(time * 0.6)).out(o0)
pic().procBy(cv(), 0, () => Math.sin(time * 0.6)).out(o1)
pic().procBy(cv(), 0, 0, () => Math.sin(time * 0.6)).out(o2)
pic().procBy(cv(), 0, 0, 0, () => 3 * Math.sin(time * 0.6)).out(o3)

render()
