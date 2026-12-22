// scrolls modes — every hydraToaster.scrolls path, drawn as a dot with a feedback trail so the
// shape of the path shows. Each dot is ramps moved by the path's x, y (hv circle + key).
//   o0 'H' · 'V' · 'HV' linear drift (sawtooth, wraps)
//   o1 'O' orbit (aspect-corrected) · 'J' rosette (an orbit whose radius breathes)
//   o2 'PP' bounce (triangle x, sine y) · 'C' eased square (slow-out / slow-in at each corner)
//   o3 'R' smooth random · 'RH' held random (sample and hold)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const { scrolls } = hydraToaster
const dot = (m, col, size = 0.0015) => ramps(0, 1, 0, 0, m.x, m.y).hv(0, 2).key(size, -600).color(...col)
// Feedback: the previous frame, faded, plus the new dots. brightness(−.003) subtracts a step each
// frame: a fade factor alone stalls in an 8-bit buffer and leaves grey ghost paths
const trail = (o, k = 0.985) => src(o).color(k, k, k).brightness(-0.003)

trail(o0).add(dot(scrolls('H', 0.1, 0.5), [1, 0.4, 0.3]))
  .add(dot(scrolls('V', 0.13, 0.5), [0.3, 1, 0.4]))
  .add(dot(scrolls('HV', 0.07, 0.5), [0.4, 0.6, 1])).out(o0)

trail(o1, 0.99).add(dot(scrolls('O', 0.12, 0.35), [1, 0.8, 0.3]))
  .add(dot(scrolls('J', 0.03, 0.42), [0.4, 0.9, 1])).out(o1)

trail(o2, 0.99).add(dot(scrolls('PP', 0.15, 0.4), [0.5, 1, 0.6]))
  .add(dot(scrolls('C', 0.1, 0.3), [1, 0.4, 0.8])).out(o2)

trail(o3, 0.98).add(dot(scrolls('R', 0.6, 0.4), [1, 1, 0.5]))
  .add(dot(scrolls('RH', 1.2, 0.4), [0.6, 0.6, 1])).out(o3)

render()
