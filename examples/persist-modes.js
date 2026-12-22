// persist modes — the three persistence stages, one control group at a time, on Whitney dots
// (point i orbits i× as fast as the first, so the outer dots draw the longest trails).
//   o0 .persist k 0.8 → 0.97: from short comet tails to long arcs, all fading to black (dither 1)
//   o1 .hyperDecay per channel: τ 0.03 / 0.01 / 0.003 s, n 0.8 / 1 / 1.5 for r / g / b: blue goes first,
//      then green, so each white dot leaves a trail that turns yellow, then orange-red, as it fades
//   o2 .afterglow presets in four columns, left to right P1 · P39 · P31 · P4: in each column a dot rises at a steady
//      0.6 screen heights a second (wrapping at the top); P1 a short green tail, P39 a long one, P31 next to none (its power-law skirt is very faint), P4 a short white tail
//   o3 .afterglow('P7') on an orange dot, tint 1 (left half) vs tint 0 (right half): tint 1 recolours it to the
//      P7 cascade (a pale flash that fades yellow-green), tint 0 keeps the dot's orange and uses only the decay
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Five dots on concentric orbits, the outer ones faster (≤ 0.25 turn/s)
const dots = () => whitney(5, () => time * 0.05, 0.4, 1, 0.008, 0, 3)

dots().persist(o0, () => 0.885 + 0.085 * Math.sin(time * 0.25)).out(o0)

dots().hyperDecay(o1, 0.03, 0.8, 1, 1, 0.01, 0.003, 1, 1.5).out(o1)

// Columns: one rising dot per column; each column has its own chain and reads o2 only where it shows
const col = (i) => gradient().r().thresh(i / 4, 0.001).diff(gradient().r().thresh((i + 1) / 4, 0.001))
const bob = (i) => shape(24, 0.05, 0.01).scale(1, 9 / 16, 1).scroll(0.375 - i * 0.25, () => time * 0.6)
bob(0).afterglow(o2, 'P1').mult(col(0))
  .add(bob(1).afterglow(o2, 'P39').mult(col(1)))
  .add(bob(2).afterglow(o2, 'P31').mult(col(2)))
  .add(bob(3).afterglow(o2, 'P4').mult(col(3)))
  .out(o2)

const right = () => gradient().r().thresh(0.5, 0.001)
const orange = (x) => shape(24, 0.07, 0.01).scale(1, 9 / 16, 1).scroll(x, () => time * 0.6).color(1, 0.5, 0.1)
orange(0.25).afterglow(o3, 'P7', 1, 1).mult(right().invert())
  .add(orange(-0.25).afterglow(o3, 'P7', 1, 0).mult(right()))
  .out(o3)

render()
