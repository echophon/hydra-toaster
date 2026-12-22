// fold — the analog video-synth frequency doubler (wavefolder / mirror) in closed form.
//   <chain>.fold(freq, phase, spread)        T(freq·x + phase), T(x) = 1 − |1 − 2·fract(x)|
//   <chain>.foldBy(cv, depth, freq, fm)       per-pixel phase (depth) and frequency (fm) from cv's luma
//   freq 0.5 = passthrough · 1 = one doubler · 16 = five cascaded doublers · phase scrolls seamlessly
//   spread 1 = luma folded into R, G, B at freq, freq/2, freq/4 (/1 /2 /4 outputs)
//   o0 concentric rings · o1 /1 /2 /4 colour bars · o2 fold as a modulator · o3 foldBy with an osc CV
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// A radial ramp (shape with no radius, all smoothing) folded into rings that scroll outward
shape(100, 0, 1.5).fold(() => 6 + 4 * Math.sin(time * 0.2), () => -time * 0.3).color(1, 0.6, 0.2).out(o0)

// A horizontal ramp into the three doubler outputs: bars at three related frequencies, one per channel
gradient(0).r().fold(() => 3 + 2 * Math.sin(time * 0.15), () => time * 0.05, 1).out(o1)

// Composes like any chain: here a folded noise field is the displacement for an osc
osc(30, 0.05, 1.2).modulate(noise(2, 0.05).fold(4, () => time * 0.1), 0.15).out(o2)

// foldBy: the osc's luma is a per-pixel control voltage on the rings' phase and frequency
shape(100, 0, 1.5).foldBy(osc(4, 0.1).rotate(() => time * 0.1), 3, 8, 0.5).color(0.3, 0.9, 1).out(o3)

render()
