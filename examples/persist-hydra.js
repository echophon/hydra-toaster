// persist / hyperDecay / afterglow × Hydra — the storage stage closes a loop on its own output, so everything
// before it is what gets stored and everything after it acts on the stored trail again every frame.
//   o0 a radar scope: drifting noise "targets" lit only where a sweep passes (a thin bar .wrap()ped into a turning
//      radius, 12 s a turn), kept by .hyperDecay with enc 2 so the faint power-law tail lasts most of a turn
//   o1 .hue() AFTER .persist: the stored trail is hue-shifted again every frame, so trails run through the spectrum as they age
//   o2 .mult(osc) BEFORE .persist: an osc colours the Whitney points where they are lit, and each trail keeps the
//      colour it was given (the osc drifts, so old and new parts of a trail differ)
//   o3 Laposky's filter wheel (oscillon wheel > 0) into .afterglow('P39', 1, 0): tint 0 keeps the wheel's
//      red / blue / green sectors and takes only P39's decay, so each colour leaves its own trail
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

const sweep = (w) => gradient().r().scrollX(() => -time / 12).thresh(1 - w, 0.002).wrap(0.5, 0.5, 0, 0.5)
noise(5, 0.02).thresh(0.6, 0.05).mult(sweep(0.012))
  .color(0.1, 1, 0.2).hyperDecay(o0, 0.05, 1, 1, 2).out(o0)

const free = [0, 1, 0, 0, 0, 0, 0]          // damp, turns, fx2, fy2, px2, py2, py: one undamped period, one pendulum per axis
const plain = [0, 0, 0, 0, 0, 0, 0, 0]      // shape, modf, am, fm, circ, drive, expo, wheel: pure sines
oscillon(3, 2, () => time * 0.6, () => time * 0.3, 0.3, ...free, ...plain, 160, 1.5, 1, 1,
  () => 0.5 + 0.28 * Math.sin(time * 0.37), () => 0.5 + 0.25 * Math.sin(time * 0.53))
  .color(1, 0.4, 0.1).persist(o1, 0.96).hue(0.012).out(o1)

whitney(240, tonic(1 / 600, 6, 0.75, 0.23), 0.45, 1, 0.003, 0, 1).mult(osc(3, 0.03, 1.4)).persist(o2, 0.85).out(o2)

oscillon(2, 3, () => time * 0.1, 0, 0.8, ...free, 0, 0, 0, 0, 0, 0, 0.5, () => 0.001 + time * 0.03, 320, 1.4, 1, 0.5)
  .phosphor(1.3, 1, 1, 1).afterglow(o3, 'P39', 1, 0).out(o3)

render()
