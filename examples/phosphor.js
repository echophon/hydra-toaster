// phosphor — the display curve for linear beam light: 1 − e^(−k·light·tint) per channel.
//   <light>.phosphor(k, r, g, b)     k = exposure · (r, g, b) = the phosphor's colour (tint)
//   Oscillograph and linear-light Whitney sources output light that can exceed 1; phosphor rolls it
//   off instead of clipping. With unequal tints the strongest channel saturates first, so
//   overexposed cores burn toward white while thin parts keep the phosphor's colour.
//   o0 P1 green (the default) · o1 P11 blue · o2 amber on a harmonograph · o3 P4 white on summed Whitney voices
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

const plain = [0, 0, 0, 0, 0, 0, 0, 0]      // shape, modf, am, fm, circ, drive, expo, wheel: pure sines

oscillon(3, 2, () => time * 0.3, 0, 0.75).phosphor().out(o0)

// k 2.5: the slow turning points burn white, the fast middle stays blue
oscillon(5, 4, () => time * 0.2, 0, 0.75).phosphor(2.5, 0.3, 0.5, 1).out(o1)

oscillon(2, 3, 0, 0, 0.85, 0.25, 5, 3, 2, () => 0.3 + time * 0.05, 0.9, 1.5708, ...plain, 512, 1.4, 1, 0.5)
  .phosphor(1.5, 1, 0.55, 0.15).out(o2)

// Two voices summed as light (gain 0), then one curve: where they overlap they add before the roll-off
const r = tonic(1 / 600, 6, 0.75, 0.23)
whitney(360, r, 0.45, 1, 0.004, 0.5, 0).color(1, 0.6, 0.3)
  .add(arabesque(240, r, 0.3, 3, 1, 1, 0.004, 0.5, 0).color(0.3, 0.6, 1))
  .phosphor(1.5, 1, 1, 1).out(o3)

render()
