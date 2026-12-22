// strip modes — one argument at a time, each recording the same subject: a bar turning about the centre, a blue
// ball on a slow loop, over a dim drifting osc. Each output is its own record (prev = itself).
//   o0 angle (turns) stepping through eight directions, 8 s each (0 leftward, 0.125 up-left, 0.25 up, …), slit through
//      the centre (pos 0.5): each moment is written along the slit and flows away from it at right angles; the half
//      ahead of the slit keeps the older record. On the diagonals px = √2 is exactly one pixel across and one up, so
//      nothing is resampled (other angles shift by fractions of a pixel and the record breaks up)
//   o1 px 0.5 ↔ 3 at angle 0.25 (rows moving up, the centre row written at the bottom): pixels per frame, so the
//      record stretches (more space per moment) and squeezes as px changes
//   o2 pos with px 0, a scanner: nothing moves; a 3-px slit sweeps right then back (pos 0 ↔ 1, 20 s a round trip)
//      and leaves each column as it passes, so the bar is caught at a different moment in every column
//   o3 width 1 ↔ 60 px, a photo-finish of the centre column (px 1, angle 0): the band at the right edge shows the
//      subject live, width px wide, and its trailing edge leaves the record behind it
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const subject = () => shape(4, 0.7, 0.01).scale(1, 0.05, 1).rotate(() => time * 0.4).color(1, 0.8, 0.3)
  .add(shape(30, 0.12, 0.02).scroll(() => 0.25 * Math.cos(time * 0.3), () => 0.2 * Math.sin(time * 0.5)).color(0.3, 0.7, 1))
  .add(osc(6, 0.03, 1.4).rotate(0.6), 0.3)

subject().strip(o0, [1, Math.SQRT2].fast(0.25), [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].fast(0.25), 0.5).out(o0)

subject().scrollY(-0.5).strip(o1, () => 1.75 - 1.25 * Math.cos(time * 0.15), 0.25).out(o1)

subject().strip(o2, 0, 0, [0, 1].fast(0.2).smooth(), 3).out(o2)

subject().scrollX(-0.5).strip(o3, 1, 0, 1, () => 30.5 - 29.5 * Math.cos(time * 0.15)).out(o3)

render()
