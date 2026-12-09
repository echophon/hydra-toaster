// glide + gate × Hydra — the helpers drive any argument.
//   o0 CVI Glide on a DVE: persp angles jump to new random targets every 2 s and glide there
//   o1 a timed wipe: a burst gate (2 s on, 2 s off) as the target, glided at 0.6/s, becomes the
//      wipe's t: the CVI's "with Glide, RATE 2 = wipe speed"
//   o2 strobe freeze of a mirrored, kaleided picture (the CVI live look). The effects go on the live
//      input: anything after .blend() would also re-process the held frame every frame, and never freeze
//   o3 beat: a freeze on each rising bass edge (needs audio: a.fft); falls back to every 45 frames
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const { glide, gate } = hydraToaster
const live = () => osc(15, 0.1, 1.3).rotate(() => time * 0.3).add(shape(3, 0.3, 0.01).scrollX(() => 0.3 * Math.sin(time * 2)))
const step = (seed, amp) => () => amp * Math.sin((Math.floor(time / 2) + seed) * 78.233)

const P = [glide(step(1, 0.9), 0.7), glide(step(2, 1.2), 0.7), glide(step(3, 0.6), 0.7), 2, 0, 0, 0.75]
solid(0.08, 0.08, 0.12).layer(live().persp(...P).mask(perspMatte(...P))).out(o0)

osc(20, 0.1, 1.2).wipe(voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3), glide(gate('burst', 120, 120), 0.6), 3, 0.02, 0, 1, 0.5, 0.5, 0.03).out(o1)

src(o2).blend(live().mirror(0.5, 0.5, 1, 1).kaleid(4), gate('strobe', 12)).out(o2)

const beat = gate('beat', 0.6, 0), every = gate('strobe', 45)
src(o3).blend(live().colorama(0.3), () => Math.max(beat(), every())).out(o3)

render()
