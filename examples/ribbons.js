// ribbons — the Ribbons 3-bit digitizer + Octal sequencer: luma between lo and hi → 8 bands,
// written as bits (R = fours, G = twos, B = ones). The window key (lo…hi) goes to alpha.
//   <chain>.ribbons(lo, hi, rot, soft)   rot rotates the band → colour map (mod 8) · soft blends
//   o0 binary rings, palette cycling · o1 soft bands on folded noise
//   o2 a window key: only lo…hi is coloured, layer() shows the osc elsewhere · o3 a warped osc
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// A radial shape signal (hv) cut into 8 rings; rot steps 8× a second, so the colours march outward
gradient().scale(1, () => height / width, 1).hv(0, 2).ribbons(0, 1, () => Math.floor(time * 8)).out(o0)

// fold first (×3 the bands), then soft-edged ribbons
noise(2, 0.05).fold(1.5, () => time * 0.05).ribbons(0, 1, 0, 0.6).out(o1)

// The window key as a matte: rings between luma .3 and .7 are coded, the rest shows the osc
osc(20, 0.05, 0.8).layer(shape(100, 0, 1.5).fold(2, () => -time * 0.1).ribbons(0.3, 0.7, () => Math.floor(time * 2)))
  .out(o2)

// Any luminance signal works: a noise-warped scanOsc becomes contour-coded colour bars
scanOsc(3 / 64, 64, 2, 1).modulate(noise(2.5, 0.1), 0.25).ribbons(0.05, 0.95, 0, 0.25).out(o3)

render()
