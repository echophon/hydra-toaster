// chromaKey modes — on a colour field that covers the IQ plane (an osc with all three
// channels out of phase, modulated), so the key's window shows as a cut-out region.
// Keyed areas are transparent, so layer() shows the white background through them.
//   o0 size sweeping 0.02 → 0.3: the window grows (fringe 0.05)
//   o1 fringe sweeping 0.01 → 0.3: the same window, hard edge → wide soft edge
//   o2 the key colour circling the IQ plane (a circle of radius 0.4): the cut-out travels
//   o3 a darker green screen: left the default (pure-green) key, right aimed with hydraToaster.iqOf
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { iqOf } = hydraToaster

const field = () => osc(4, 0.05, 2).modulate(noise(2, 0.1), 0.3)
const over = (keyed) => solid(1, 1, 1).layer(keyed)
const orange = iqOf(0.9, 0.3, 0.2) // an orange in the field

over(field().chromaKey(...orange, () => 0.16 + 0.14 * Math.sin(time * 0.6), 0.05)).out(o0)

over(field().chromaKey(...orange, 0.1, () => 0.155 + 0.145 * Math.sin(time * 0.6))).out(o1)

over(field().chromaKey(() => 0.4 * Math.cos(time * 0.5), () => 0.4 * Math.sin(time * 0.5), 0.08, 0.05)).out(o2)

// Left half: the default key (pure green) on a darker green screen: only partly keyed.
// Right half: aimed with iqOf at the actual screen colour: fully keyed.
// color(…, 0): add() sums alpha too, and an alpha of 2 would halve the key's effect
const screen = () => solid(0.1, 0.6, 0.15).add(noise(4, 0.1).color(0.03, 0.08, 0.03, 0))
const dark = iqOf(0.1, 0.6, 0.15)
// Split the frame with a hard key on the horizontal ramp (Hydra's scrollX would wrap a shape mask)
const left = () => ramps().r().key(0.5, -1000), right = () => ramps().r().key(0.5, 1000)
over(screen().chromaKey()).mask(left())
  .add(over(screen().chromaKey(...dark, 0.1, 0.05)).mask(right()))
  .out(o3)

render()
