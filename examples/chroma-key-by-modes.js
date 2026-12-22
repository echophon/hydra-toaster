// chromaKeyBy modes — a flat orange whose hue turns slowly (iq), keyed with cv = gradient(), so
// the keyed region is a window drawn on screen at the colour's chroma (½ + (I, Q)/depth).
// Keyed areas are transparent, so layer() shows the white background through them.
//   o0 depth stepping 0.75 → 1 → 1.5, 3 s each: the window's orbit shrinks (the map is stretched)
//   o1 size sweeping 0.02 → 0.15 (fringe 0.02): the window grows
//   o2 fringe sweeping 0.005 → 0.1: the same window, hard edge → soft edge
//   o3 a noise-warped gradient as the CV: the window's edges ripple
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const col = () => solid(0.8, 0.5, 0.2).iq(() => time * 0.05)
const over = (keyed) => solid(1, 1, 1).layer(keyed)

over(col().chromaKeyBy(gradient(), [0.75, 1, 1.5].fast(2 / 3), 0.06, 0.02)).out(o0)

over(col().chromaKeyBy(gradient(), 1, () => 0.085 + 0.065 * Math.sin(time * 0.5), 0.02)).out(o1)

over(col().chromaKeyBy(gradient(), 1, 0.08, () => 0.0525 + 0.0475 * Math.sin(time * 0.5))).out(o2)

over(col().chromaKeyBy(gradient().modulate(noise(3, 0.05), 0.06), 1, 0.08, 0.02)).out(o3)

render()
