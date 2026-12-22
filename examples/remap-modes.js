// remap / polar modes.
//   o0 polar dir 0, shown raw: red = radius (0 at the centre), green = angle (seam at 9 o'clock)
//   o1 polar dir 1, shown raw: the ramps read as (radius, angle) and turned back into (x, y)
//   o2 remap amount sweeping 0 → 1: an osc bending from straight into a polar wrap
//   o3 polar's centre (cx, cy) circling: the spokes' hub moves
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Square ramp pair on a wide frame. gradient(), not ramps(): the stretch takes x past 0…1,
// where ramps' default edge (wrap) would cut the field into blocks
const round = () => gradient().scale(1, () => height / width, 1)

round().polar().color(0.5, 1, 0).out(o0) // red ½: on a wide frame the radius reaches ~1.8 at the sides

ramps().polar(1).out(o1)

osc(2 * Math.PI * 6, 0.1, 1.2).rotate(Math.PI / 2)
  .remap(round().polar(), () => 0.5 + 0.5 * Math.sin(time * 0.5)).out(o2)

osc(2 * Math.PI * 8, 0.1, 1.2).rotate(Math.PI / 2)
  .remap(ramps().polar(0, () => 0.5 + 0.25 * Math.cos(time * 0.4), () => 0.5 + 0.25 * Math.sin(time * 0.4))).out(o3)

render()
