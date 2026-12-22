// logic modes — operators between the same two chains, per channel:
// A = a horizontal triangle (ramps mirrored), B = a radial ramp; folded so the result shows.
//   o0 mode 3 |a − b| (XOR) · o1 mode 4 biased difference (a − b)/2 + ½ · o2 mode 5 mix (fixed blends per channel)
//   o3 all six in turn, 2 s each: 0 avg · 1 min (AND) · 2 max (OR) · 3 XOR · 4 diff · 5 mix
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const A = () => ramps(1, 1, 0, 0, () => time * 0.05).r()
const B = () => shape(100, 0, 1.5)
const show = (mode, col) => A().logic(B(), mode).fold(3).color(...col)

show(3, [1, 0.7, 0.3]).out(o0)
show(4, [0.4, 1, 0.6]).out(o1)
A().logic(B(), 5).fold(3).out(o2)
show([0, 1, 2, 3, 4, 5], [1, 0.5, 0.9]).out(o3)

render()
