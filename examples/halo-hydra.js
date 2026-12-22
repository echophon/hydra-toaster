// halo × Hydra — a colour stage that adds the halo of a TEXTURE, read at the screen position.
//   o0 the light the others read: a 5:4 Lissajous on P11 blue (oscillon → .phosphor), no halo
//   o1 .modulate(noise) after halo: the warp moves src(o0), but halo reads o0 at the screen position, so the
//      trace wobbles while its ring stays put (to warp both, warp in an output first and halate that)
//   o2 halo inside a zoom loop (monitor → .spin(0.01, 1.01) → × 0.85 → .vidicon): halo-lit echoes drift outward
//      and the loop averages away the tap jitter
//   o3 the halo of o0 laid on a different chain, a dim osc: ring and moat without the trace that made them
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

oscillon(5, 4, () => time * 0.15, 0, 0.8).phosphor(1.5, 0.3, 0.5, 1).out(o0)

src(o0).halo(o0, 0.03, 1).modulate(noise(2, 0.05), 0.02).persist(o1, 0.5).out(o1)

src(o0).halo(o0, 0.03, 1).add(monitor(o2, 0.001, 4).spin(0.01, 1.01).color(0.85, 0.85, 0.85)).vidicon(o2, 0, 0).out(o2)

osc(4, 0.02, 1.2).color(0.08, 0.08, 0.08).halo(o0, 0.05, 2).persist(o3, 0.7).out(o3)

render()
