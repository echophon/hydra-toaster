// arabesqueBy modes — the same cv (a horizontal ramp), one argument at a time.
//   o0 depth 0 → 0.01 · o1 mx swinging (polarity switch) with depth 0.004 · o2 span 1 → 4 · o3 strobe 6 over expo (open shutter)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const r = () => 1 / 4 + 0.001 * Math.sin(time * 0.2)
const cv = () => gradient().r()

arabesqueBy(cv(), 360, r, () => 0.005 + 0.005 * Math.sin(time * 0.5)).color(1, 0.75, 0.3).out(o0)
arabesqueBy(cv(), 360, r, 0.004, 0.3, 3, () => Math.cos(time * 0.3), 1).color(0.4, 0.9, 1).out(o1)
arabesqueBy(cv(), 360, r, 0.004, 0.3, () => 2.5 + 1.5 * Math.sin(time * 0.4)).color(0.8, 1, 0.6).out(o2)
arabesqueBy(cv(), 180, r, 0.004, 0.3, 3, 1, 1, 0.003, 0, 1, 0.003, 6).color(1, 0.5, 0.9).out(o3)

render()
