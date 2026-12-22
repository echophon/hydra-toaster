// Whitney linear light — gain ≤ 0 returns the light itself instead of the film curve 1 − e^(−gain·light).
//   Every Whitney source (whitney, arabesque, and their By/Data twins)
//   takes it: gain 0 = light × 1, gain −2 = light × 2.
//   o0 a three-voice canon, each voice film-curved, then added: where voices overlap they clip to white
//   o1 the same canon in linear light, one .phosphor() curve for the sum: overlaps mix their colours
//   o2 linear light into .persist: trails decay from true light, as the oscillograph family does
//   o3 linear arabesque through .afterglow('P7'): lit points are a pale blue-green white (both layers excited at once);
//      as they move on, the blue layer dies within a frame and only a faint yellow-green power-law tail stays behind
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 600, 6, 0.7, 0.23), lag = 0.0008
const voice = (dt, gain) => whitney(360, () => r() - dt, 0.45, 1, 0.004, 0.5, gain)

voice(0, 1.5).color(1, 0.3, 0.2).add(voice(lag, 1.5).color(0.2, 1, 0.4)).add(voice(2 * lag, 1.5).color(0.3, 0.4, 1)).out(o0)
voice(0, 0).color(1, 0.3, 0.2).add(voice(lag, 0).color(0.2, 1, 0.4)).add(voice(2 * lag, 0).color(0.3, 0.4, 1)).phosphor(1.5, 1, 1, 1).out(o1)
whitney(360, r, 0.45, 1, 0.003, 0.5, -1).color(0.6, 0.9, 1).persist(o2, 0.9).out(o2)
arabesque(240, r, 0.3, 3, 1, 1, 0.004, 0.5, 0).afterglow(o3, 'P7').out(o3)

render()
