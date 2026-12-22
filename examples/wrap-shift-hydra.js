// wrapShift × Hydra.
//   o0 after noise: every brightness contour wraps, so the field turns into moving contour bands
//   o1 inside modulate: a wrapped radial ramp as displacement tears the osc along a ring
//   o2 after colorama: each colour channel wraps round on its own, so the palette cycles with hard seams
//   o3 two comparators (H and V pulses, widths drifting) XORed with diff, then kaleid
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

noise(2, 0.1).wrapShift(() => time * 0.05 % 1).color(0.4, 1, 0.8).out(o0)

osc(30, 0.05, 1).modulate(shape(100, 0, 1.5).wrapShift(() => time * 0.1 % 1), 0.3).out(o1)

osc(10, 0.1, 1.4).colorama(0.2).wrapShift(() => time * 0.05 % 1).out(o2)

ramps().r().wrapShift(() => time * 0.05 % 1, 2).diff(ramps().g().wrapShift(() => time * 0.07 % 1, 2)).kaleid(4).out(o3)

render()
