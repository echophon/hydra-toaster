// vidicon — the camera tube's memory (Crutchfield eq. 4), added to the incoming light (the chain):
//   <light>.vidicon(prev, lag, leak, sigma, dither)      color
//     lag   share of the previous frame kept as it was (decay)
//     leak  share of the previous frame kept blurred by a Gaussian σ = sigma (height units): diffusion
//     dither 1 rounds stochastically (as .persist), so trails reach black in 8 bits; leak 0 = .persist(prev, lag)
//   Plain feedback merges decay, blur and gain into one .color(); here they are separate knobs.
//   o0 lag only: a sharp trail · o1 leak: the trail spreads as it fades (smoke)
//   o2 a monitor loop whose memory diffuses: blobs instead of fine rings · o3 a Whitney figure with a diffusing afterimage
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Argument groups, spread into the calls so each one shows only what it changes:
const free = [0, 1, 0, 0, 0, 0, 0]          // damp, turns, fx2, fy2, px2, py2, py: one undamped period, one pendulum per axis
const plain = [0, 0, 0, 0, 0, 0, 0, 0]      // shape, modf, am, fm, circ, drive, expo, wheel: pure sines
fps = 30
const fig = () => oscillon(3, 2, () => time * 1.5, 0, 0.3, ...free, ...plain, 120, 1.5, 1, 1, () => 0.5 + 0.25 * Math.sin(time * 0.4), 0.5)
  .phosphor(1.5, 1, 0.7, 0.3)

fig().vidicon(o0, 0.9, 0).out(o0)
fig().vidicon(o1, 0.3, 0.65, 0.006).out(o1)

monitor(o2, 0.001, 4).spin(0.698, 0.97).color(0.6, 0.6, 0.6).contrast(1.2)
  .add(shape(100, 0.04, 0.02).scroll(() => 0.2 * Math.sin(time * 0.7), 0).color(0.4, 0.8, 1)).vidicon(o2, 0.05, 0.3, 0.004).out(o2)

whitney(360, () => time / 600, 0.45, 1, 0.003).color(0.6, 0.9, 1).vidicon(o3, 0.5, 0.45, 0.003).out(o3)

render()
